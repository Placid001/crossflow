import { formatUnits, parseAbi } from 'viem';
import { getAaveClient } from './client';
import { AAVE_DEPLOYMENTS, type AaveNetwork } from './deployments';

const addressesProviderAbi = parseAbi([
  'function getPool() view returns (address)',
]);

const poolAbi = parseAbi([
  'function getUserAccountData(address user) view returns (uint256 totalCollateralBase,uint256 totalDebtBase,uint256 availableBorrowsBase,uint256 currentLiquidationThreshold,uint256 ltv,uint256 healthFactor)',
]);

const dataProviderAbi = parseAbi([
  'function getAllReservesTokens() view returns ((string symbol,address tokenAddress)[])',
  'function getReserveTokensAddresses(address asset) view returns (address aTokenAddress,address stableDebtTokenAddress,address variableDebtTokenAddress)',
  'function getUserReserveData(address asset,address user) view returns (uint256 currentATokenBalance,uint256 currentStableDebt,uint256 currentVariableDebt,uint256 principalStableDebt,uint256 scaledVariableDebt,uint256 stableBorrowRate,uint256 liquidityRate,uint40 stableRateLastUpdated,bool usageAsCollateralEnabledOnUser)',
]);

const tokenAbi = parseAbi([
  'function decimals() view returns (uint8)',
]);

export async function getAaveAccount(
  network: AaveNetwork,
  address: `0x${string}`
) {
  const deployment = AAVE_DEPLOYMENTS[network];
  const client = getAaveClient(network);

  const [pool, reserves] = await Promise.all([
    client.readContract({
      address: deployment.addressesProvider,
      abi: addressesProviderAbi,
      functionName: 'getPool',
    }),
    client.readContract({
      address: deployment.dataProvider,
      abi: dataProviderAbi,
      functionName: 'getAllReservesTokens',
    }),
  ]);

  const [accountData, positions] = await Promise.all([
    client.readContract({
      address: pool,
      abi: poolAbi,
      functionName: 'getUserAccountData',
      args: [address],
    }),
    Promise.all(
      reserves.map(async (asset) => {
        const [tokens, reserve, decimals] = await Promise.all([
          client.readContract({
            address: deployment.dataProvider,
            abi: dataProviderAbi,
            functionName: 'getReserveTokensAddresses',
            args: [asset.tokenAddress],
          }),
          client.readContract({
            address: deployment.dataProvider,
            abi: dataProviderAbi,
            functionName: 'getUserReserveData',
            args: [asset.tokenAddress, address],
          }),
          client.readContract({
            address: asset.tokenAddress,
            abi: tokenAbi,
            functionName: 'decimals',
          }),
        ]);

        return {
          symbol: asset.symbol,
          assetAddress: asset.tokenAddress,
          aTokenAddress: tokens[0],
          stableDebtTokenAddress: tokens[1],
          variableDebtTokenAddress: tokens[2],
          supplied: formatUnits(reserve[0], decimals),
          stableDebt: formatUnits(reserve[1], decimals),
          variableDebt: formatUnits(reserve[2], decimals),
          usedAsCollateral: reserve[8],
          isBorrowing: reserve[1] > BigInt(0) || reserve[2] > BigInt(0),
        };
      })
    ),
  ]);

  const activePositions = positions.filter(
    (position) =>
      Number(position.supplied) > 0 ||
      Number(position.stableDebt) > 0 ||
      Number(position.variableDebt) > 0
  );

  return {
    success: true,
    protocol: 'Aave V3',
    network: deployment.name,
    chainId: deployment.chainId,
    address,
    account: {
      totalCollateralUsd: formatUnits(accountData[0], 8),
      totalDebtUsd: formatUnits(accountData[1], 8),
      availableBorrowsUsd: formatUnits(accountData[2], 8),
      currentLiquidationThreshold: formatUnits(accountData[3], 4),
      ltv: formatUnits(accountData[4], 4),
      healthFactor:
        accountData[5] === BigInt(2) ** BigInt(256) - BigInt(1)
          ? null
          : formatUnits(accountData[5], 18),
    },
    positions: activePositions,
    asOf: new Date().toISOString(),
  };
}
