import {
  createPublicClient,
  defineChain,
  http,
} from 'viem';
import { AAVE_DEPLOYMENTS, type AaveNetwork } from './deployments';

export function getAaveClient(network: AaveNetwork) {
  const deployment = AAVE_DEPLOYMENTS[network];

  const chain = defineChain({
    id: deployment.chainId,
    name: deployment.name,
    nativeCurrency: deployment.nativeCurrency,
    rpcUrls: {
      default: {
        http: [deployment.rpcUrl],
      },
    },
  });

  return createPublicClient({
    chain,
    transport: http(deployment.rpcUrl),
  });
}
