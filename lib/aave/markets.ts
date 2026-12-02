import { formatUnits, parseAbi } from 'viem';
import { getAaveClient } from './client';
import { AAVE_DEPLOYMENTS, type AaveNetwork } from './deployments';

const providerAbi = parseAbi([
  'function getAllReservesTokens() view returns ((string symbol,address tokenAddress)[])',
  'function getReserveConfigurationData(address asset) view returns (uint256 decimals,uint256 ltv,uint256 liquidationThreshold,uint256 liquidationBonus,uint256 reserveFactor,bool usageAsCollateralEnabled,bool borrowingEnabled,bool stableBorrowRateEnabled,bool isActive,bool isFrozen)',
  'function getReserveData(address asset) view returns (uint256 unbacked,uint256 accruedToTreasuryScaled,uint256 totalAToken,uint256 totalStableDebt,uint256 totalVariableDebt,uint256 liquidityRate,uint256 variableBorrowRate,uint256 stableBorrowRate,uint256 averageStableBorrowRate,uint256 liquidityIndex,uint256 variableBorrowIndex,uint40 lastUpdateTimestamp)',
  'function getReserveTokensAddresses(address asset) view returns (address aTokenAddress,address stableDebtTokenAddress,address variableDebtTokenAddress)',
]);

const erc20Abi = parseAbi([
  'function balanceOf(address account) view returns (uint256)',
]);

function rayToApr(rate: bigint): string {
  return ((Number(rate) / 1e27) * 100).toFixed(6);
}

export async function getAaveMarkets(network: AaveNetwork) {
  const deployment = AAVE_DEPLOYMENTS[network];
  const client = getAaveClient(network);

  const reserves = await client.readContract({
    address: deployment.dataProvider,
    abi: providerAbi,
    functionName: 'getAllReservesTokens',
  });

  const results = await Promise.all(
    reserves.map(async (asset) => {
      try {
        const [configuration, reserve, tokens] = await Promise.all([
          client.readContract({
            address: deployment.dataProvider,
            abi: providerAbi,
            functionName: 'getReserveConfigurationData',
            args: [asset.tokenAddress],
          }),
          client.readContract({
            address: deployment.dataProvider,
            abi: providerAbi,
            functionName: 'getReserveData',
            args: [asset.tokenAddress],
          }),
          client.readContract({
            address: deployment.dataProvider,
            abi: providerAbi,
            functionName: 'getReserveTokensAddresses',
            args: [asset.tokenAddress],
          }),
        ]);

        const decimals = Number(configuration[0]);

        const availableLiquidity = await client.readContract({
          address: asset.tokenAddress,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [tokens[0]],
        });

        return {
          market: {
            symbol: asset.symbol,
            address: asset.tokenAddress,
            decimals,
            aTokenAddress: tokens[0],
            stableDebtTokenAddress: tokens[1],
            variableDebtTokenAddress: tokens[2],
            active: configuration[8],
            frozen: configuration[9],
            borrowingEnabled: configuration[6],
            collateralEnabled: configuration[5],
            ltvPercent: (Number(configuration[1]) / 100).toFixed(2),
            liquidationThresholdPercent: (Number(configuration[2]) / 100).toFixed(2),
            supplyEligibleByConfiguration: configuration[8] && !configuration[9],
            borrowEligibleByConfiguration:
              configuration[8] && !configuration[9] && configuration[6],
            totalSupplied: formatUnits(reserve[2], decimals),
            totalStableDebt: formatUnits(reserve[3], decimals),
            totalVariableDebt: formatUnits(reserve[4], decimals),
            availableLiquidity: formatUnits(availableLiquidity, decimals),
            supplyAprPercent: rayToApr(reserve[5]),
            variableBorrowAprPercent: rayToApr(reserve[6]),
            stableBorrowAprPercent: rayToApr(reserve[7]),
            lastUpdateTimestamp: Number(reserve[11]),
          },
          error: null,
        };
      } catch (error) {
        return {
          market: null,
          error: {
            symbol: asset.symbol,
            address: asset.tokenAddress,
            message: error instanceof Error ? error.message : 'Unknown reserve query error',
          },
        };
      }
    })
  );

  const markets = results.flatMap((result) =>
    result.market ? [result.market] : []
  );

  const failedReserves = results.flatMap((result) =>
    result.error ? [result.error] : []
  );

  return {
    network: deployment.name,
    chainId: deployment.chainId,
    protocol: 'Aave V3',
    addressesProvider: deployment.addressesProvider,
    dataSource: 'Live Aave Protocol Data Provider reserve discovery and underlying token balances',
    ratesUnit: 'APR',
    totalDiscoveredReserves: reserves.length,
    successfullyLoadedMarkets: markets.length,
    failedReserves,
    markets,
    asOf: new Date().toISOString(),
  };
}
