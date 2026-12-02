'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, Network, Layers3, ExternalLink } from 'lucide-react';

type Registration = {
  transactionHash: string;
  status: string;
  receiptStatus: string;
  blockNumber: string;
  gasUsed: string;
  destinationMatchesProcessor: boolean;
  mintEventFound: boolean;
  mintedTokenId: string | null;
  mintedAmount: string | null;
  confirmed: boolean;
  explorerUrl: string;
};

type Circuit = {
  circuitId: number;
  name: string;
  metadata: {
    inputs: number;
    outputs: number;
    stateBits: number;
    gates: number;
  };
  metadataMatches: boolean;
  registration?: Registration;
};

type Report = {
  success: boolean;
  network: string;
  chainId: number;
  processor: string;
  transistorContract: string;
  checkedAt: string;
  circuits: Circuit[];
};

function Status({ passed }: { passed: boolean }) {
  return (
    <span
      className="status-pill"
      style={{
        color: passed ? '#16a36a' : '#dc5555',
        borderColor: passed ? 'rgba(22,163,106,.3)' : 'rgba(220,85,85,.3)',
        background: passed ? 'rgba(22,163,106,.08)' : 'rgba(220,85,85,.08)',
      }}
    >
      {passed ? 'VERIFIED' : 'NEEDS REVIEW'}
    </span>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: 16,
      padding: '11px 0',
      borderBottom: '1px solid var(--border, rgba(128,128,128,.18))',
      fontSize: 13,
      flexWrap: 'wrap',
    }}>
      <span style={{ opacity: 0.65 }}>{label}</span>
      <strong style={{ textAlign: 'right', overflowWrap: 'anywhere' }}>
        {value}
      </strong>
    </div>
  );
}

export default function TapeoutPolicyCard() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadReport() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/tapeout/verification', {
        cache: 'no-store',
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error('Verification report unavailable');
      }

      setReport(result);
    } catch {
      setError('Unable to retrieve live X Layer verification data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReport();
  }, []);

  const circuit1 = report?.circuits.find(c => c.circuitId === 1);
  const circuit2 = report?.circuits.find(c => c.circuitId === 2);
  const receipt = circuit2?.registration;

  const allVerified =
    report?.circuits.length === 2 &&
    report.circuits.every(circuit => circuit.metadataMatches);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="panel-heading">
        <div>
          <h3>Circuit Deployment &amp; Verification</h3>
          <p>Live deployment status and on-chain evidence from X Layer.</p>
        </div>
        <button
          className="secondary-button"
          onClick={loadReport}
          disabled={loading}
        >
          <RefreshCw size={14} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error ? (
        <p role="alert" style={{ color: '#dc5555' }}>{error}</p>
      ) : !report ? (
        <p>Connecting to X Layer and retrieving verification data...</p>
      ) : (
        <>
          <div className="stat-grid" style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          }}>
            <div className="stat-card">
              <span>NETWORK</span>
              <strong>{report.network}</strong>
            </div>
            <div className="stat-card">
              <span>CHAIN ID</span>
              <strong>{report.chainId}</strong>
            </div>
            <div className="stat-card">
              <span>REGISTERED CIRCUITS</span>
              <strong>{report.circuits.length}</strong>
            </div>
            <div className="stat-card">
              <span>CIRCUIT #2 GATES</span>
              <strong>{circuit2?.metadata.gates ?? '—'}</strong>
            </div>
          </div>

          <section className="panel" style={{ padding: 18, margin: 0 }}>
            <div className="panel-heading">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Network size={19} />
                <div>
                  <h3>Deployment</h3>
                  <p>Live contract information from X Layer</p>
                </div>
              </div>
              <Status passed={Boolean(allVerified)} />
            </div>

            <Detail label="Network" value={report.network} />
            <Detail label="Chain ID" value={String(report.chainId)} />
            <Detail label="TapeOut Processor" value={report.processor} />
            <Detail label="Transistor Contract" value={report.transistorContract} />
          </section>

          <section className="panel" style={{ padding: 18, margin: 0 }}>
            <div className="panel-heading">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Layers3 size={19} />
                <div>
                  <h3>Registered circuits</h3>
                  <p>On-chain circuit configurations</p>
                </div>
              </div>
            </div>

            {circuit1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                padding: '16px 0',
                borderBottom: '1px solid var(--border, rgba(128,128,128,.2))',
                flexWrap: 'wrap',
              }}>
                <div>
                  <strong>Circuit #1 · {circuit1.name}</strong>
                  <p style={{ fontSize: 13, marginTop: 5, opacity: 0.7 }}>
                    {circuit1.metadata.inputs} inputs · {circuit1.metadata.outputs} output · {circuit1.metadata.gates} NAND gates
                  </p>
                </div>
                <Status passed={circuit1.metadataMatches} />
              </div>
            )}

            {circuit2 && (
              <div style={{ paddingTop: 16 }}>
                <div className="panel-heading">
                  <div>
                    <strong>Circuit #2 · {circuit2.name}</strong>
                    <p style={{ fontSize: 13, marginTop: 5, opacity: 0.7 }}>
                      Borrow capacity comparator
                    </p>
                  </div>
                  <Status passed={circuit2.metadataMatches} />
                </div>

                <div className="stat-grid" style={{
                  gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                  marginTop: 14,
                }}>
                  <div className="stat-card">
                    <span>INPUTS</span>
                    <strong>{circuit2.metadata.inputs}</strong>
                  </div>
                  <div className="stat-card">
                    <span>OUTPUTS</span>
                    <strong>{circuit2.metadata.outputs}</strong>
                  </div>
                  <div className="stat-card">
                    <span>STATE BITS</span>
                    <strong>{circuit2.metadata.stateBits}</strong>
                  </div>
                  <div className="stat-card">
                    <span>NAND GATES</span>
                    <strong>{circuit2.metadata.gates}</strong>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="panel" style={{ padding: 18, margin: 0 }}>
            <div className="panel-heading">
              <div>
                <h3>Registration evidence</h3>
                <p>Circuit #2 transaction receipt and mint confirmation</p>
              </div>
              <Status passed={Boolean(receipt?.confirmed)} />
            </div>

            {receipt ? (
              <>
                <Detail label="Transaction status" value={receipt.status} />
                <Detail label="Receipt status" value={receipt.receiptStatus} />
                <Detail
                  label="Block number"
                  value={Number(receipt.blockNumber).toLocaleString()}
                />
                <Detail
                  label="Gas used"
                  value={Number(receipt.gasUsed).toLocaleString()}
                />
                <Detail
                  label="Processor destination"
                  value={receipt.destinationMatchesProcessor ? 'Confirmed' : 'Not confirmed'}
                />
                <Detail
                  label="Mint event"
                  value={receipt.mintEventFound ? 'Confirmed' : 'Not found'}
                />
                <Detail
                  label="Minted token ID"
                  value={receipt.mintedTokenId ?? 'Unavailable'}
                />
                <Detail
                  label="NAND tokens minted"
                  value={receipt.mintedAmount ?? 'Unavailable'}
                />

                <div style={{ marginTop: 16 }}>
                  <p style={{ fontSize: 12, opacity: 0.65 }}>
                    Registration transaction
                  </p>
                  <p style={{
                    marginTop: 6,
                    fontSize: 12,
                    overflowWrap: 'anywhere',
                  }}>
                    {receipt.transactionHash}
                  </p>
                  <a
                    href={receipt.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 12,
                      fontSize: 13,
                    }}
                  >
                    View transaction <ExternalLink size={13} />
                  </a>
                </div>
              </>
            ) : (
              <p style={{ fontSize: 13 }}>
                Registration receipt evidence is currently unavailable.
              </p>
            )}
          </section>

          <div className="modal-note" style={{ alignItems: 'flex-start' }}>
            <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Verification scope</strong>
              <p style={{ marginTop: 6 }}>
                Circuit metadata and registration evidence are retrieved from
                X Layer. Circuit evaluations are read-only contract calls.
                These checks do not constitute formal verification, borrower
                approval, or authorization to execute a lending transaction.
              </p>
              <p style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
                Last checked: {new Date(report.checkedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

