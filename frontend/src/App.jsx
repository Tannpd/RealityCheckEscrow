import React, { useState, useEffect, useRef } from 'react';
import { useRealityCheck, formatGen } from './useRealityCheck';
import { 
  Lock, 
  Unlock, 
  FileText, 
  AlertTriangle, 
  RotateCw, 
  Scale, 
  Coins, 
  ExternalLink,
  Terminal,
  Activity,
  ShieldAlert,
  ShieldCheck,
  Search,
  Eye
} from 'lucide-react';

// Preset mock URLs for sandbox evaluation
const PRESET_EXIT_SCAM_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/hype_electronics_404.txt';
const PRESET_EXIT_SCAM_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/hype_electronics_scam.txt';

const PRESET_COUNTERFEIT_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/leather_jacket_advert.txt';
const PRESET_COUNTERFEIT_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/leather_jacket_counterfeit.txt';

const PRESET_SAFE_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/canvas_shoes_advert.txt';
const PRESET_SAFE_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/canvas_shoes_delay_review.txt';

export default function App() {
  const {
    address,
    escrows,
    contractBalance,
    loading,
    error,
    txHash,
    txStatus,
    connectWallet,
    fetchEscrowsState,
    createEscrow,
    releaseEscrow,
    openDispute,
    contractAddress
  } = useRealityCheck();

  // Selected escrow for the Forensic scan panel
  const [selectedEscrowId, setSelectedEscrowId] = useState(null);

  // Form states
  const [sellerAddressInput, setSellerAddressInput] = useState('');
  const [depositInput, setDepositInput] = useState('5.0');
  
  const [storeUrlInput, setStoreUrlInput] = useState('');
  const [reviewUrlInput, setReviewUrlInput] = useState('');

  // Diagnostic log system
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [typedAnalysis, setTypedAnalysis] = useState('');
  const analysisTimerRef = useRef(null);

  const addConsoleLog = (msg) => {
    const time = new Date().toLocaleTimeString();
    setConsoleLogs((prev) => [{ time, msg }, ...prev]);
  };

  // Diagnostic logs on initialization
  useEffect(() => {
    addConsoleLog('REALITYCHECK ESCROW FORENSICS CORE ONLINE.');
    addConsoleLog('Anti-Scam Consensus Nodes: ENFORCING.');
    if (contractAddress && contractAddress !== '0x0000000000000000000000000000000000000000') {
      addConsoleLog(`Linked smart contract: ${contractAddress}`);
    } else {
      addConsoleLog('Waiting for contract deployment. Check environment settings.');
    }
  }, [contractAddress]);

  useEffect(() => {
    if (address) {
      addConsoleLog(`Agent wallet authenticated: ${address}`);
    }
  }, [address]);

  useEffect(() => {
    if (txStatus) {
      addConsoleLog(`[VM STATUS] ${txStatus}`);
    }
    if (error) {
      addConsoleLog(`[VM WARNING] ERROR DECREED: ${error}`);
    }
  }, [txStatus, error]);

  // Set initial selected escrow
  useEffect(() => {
    if (escrows.length > 0 && selectedEscrowId === null) {
      setSelectedEscrowId(escrows[0].id);
    }
  }, [escrows, selectedEscrowId]);

  const activeEscrow = escrows.find((e) => Number(e.id) === Number(selectedEscrowId));

  // Typewriter effect for forensic QA report
  useEffect(() => {
    if (analysisTimerRef.current) {
      clearInterval(analysisTimerRef.current);
    }
    setTypedAnalysis('');

    if (activeEscrow && activeEscrow.qa_analysis) {
      const fullText = activeEscrow.qa_analysis;
      let currentIndex = 0;
      
      analysisTimerRef.current = setInterval(() => {
        if (currentIndex < fullText.length) {
          setTypedAnalysis((prev) => prev + fullText[currentIndex]);
          currentIndex++;
        } else {
          clearInterval(analysisTimerRef.current);
        }
      }, 8);
    }

    return () => {
      if (analysisTimerRef.current) {
        clearInterval(analysisTimerRef.current);
      }
    };
  }, [selectedEscrowId, activeEscrow?.qa_analysis]);

  // Load sandbox presets
  const loadPreset = (type) => {
    if (type === 'exit_scam') {
      setStoreUrlInput(PRESET_EXIT_SCAM_STORE);
      setReviewUrlInput(PRESET_EXIT_SCAM_REVIEW);
      addConsoleLog('Loaded exit-scam template (Deleted storefront + 404 rug pull).');
    } else if (type === 'counterfeit') {
      setStoreUrlInput(PRESET_COUNTERFEIT_STORE);
      setReviewUrlInput(PRESET_COUNTERFEIT_REVIEW);
      addConsoleLog('Loaded counterfeit template (Promised leather vs cheap vinyl review).');
    } else {
      setStoreUrlInput(PRESET_SAFE_STORE);
      setReviewUrlInput(PRESET_SAFE_REVIEW);
      addConsoleLog('Loaded clean template (Canvas shoes received, minor delivery delay complain).');
    }
  };

  const handleCreateEscrow = async (e) => {
    e.preventDefault();
    if (!address) {
      addConsoleLog('Authentication required. Click "Connect Wallet" first.');
      return;
    }
    if (!sellerAddressInput || !depositInput) {
      addConsoleLog('Please input seller address and deposit value.');
      return;
    }
    try {
      addConsoleLog(`Locking ${depositInput} GEN in Escrow for Seller ${sellerAddressInput}...`);
      await createEscrow(sellerAddressInput, depositInput);
      addConsoleLog('Escrow created successfully on GenLayer Ledger.');
      setSellerAddressInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleReleaseEscrow = async (eid) => {
    try {
      addConsoleLog(`Initiating manual payout release for Escrow #${eid}...`);
      await releaseEscrow(eid);
      addConsoleLog(`Escrow #${eid} manually resolved. Payout released to seller.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDispute = async (e) => {
    e.preventDefault();
    if (!activeEscrow) return;
    if (!storeUrlInput || !reviewUrlInput) {
      addConsoleLog('Both Expectation Store URL and Reality Review URL are required to dispute.');
      return;
    }
    try {
      addConsoleLog(`Opening dispute for Escrow #${activeEscrow.id}...`);
      await openDispute(activeEscrow.id, storeUrlInput, reviewUrlInput);
      addConsoleLog(`AI Consensus finalized for Escrow #${activeEscrow.id}.`);
      setStoreUrlInput('');
      setReviewUrlInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const truncateAddr = (addr) => {
    if (!addr) return '0x0';
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE': 
        return <span className="status-tag tag-active">Active Escrow</span>;
      case 'DISPUTED': 
        return <span className="status-tag tag-disputed">Disputed</span>;
      case 'RELEASED': 
        return <span className="status-tag tag-released">Payout Released</span>;
      case 'REFUNDED': 
        return <span className="status-tag tag-refunded">Refunded (Scam)</span>;
      case 'FAILED': 
        return <span className="status-tag tag-failed">Consensus Error</span>;
      default: 
        return <span className="status-tag">{status}</span>;
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="header-logo">
              <div className="header-logo-spin"></div>
              <Activity className="header-logo-icon" size={16} />
            </div>
            <div className="header-title-wrapper">
              <h1 className="header-title">
                RealityCheck <span>Escrow</span>
              </h1>
              <p className="header-subtitle">
                E-Commerce Anti-Scam Protocol • GenLayer AI Consensus
              </p>
            </div>
          </div>
          
          <div className="header-stats">
            <div className="stat-box">
              <span className="stat-label">Escrow Vaults</span>
              <span className="stat-value">
                {formatGen(contractBalance)} <span className="stat-unit">GEN</span>
              </span>
            </div>
            
            {address ? (
              <div className="wallet-badge">
                <div className="blink-dot safe"></div>
                <span className="wallet-address">{truncateAddr(address)}</span>
              </div>
            ) : (
              <button onClick={connectWallet} className="btn-cyber-primary">
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="main-content">
        
        {/* Left column - Setup & Presets */}
        <section className="sidebar-col">
          
          {/* Create Escrow */}
          <div className="cyber-panel">
            <h2 className="panel-title">
              <Lock size={16} /> Lock Payment in Escrow
            </h2>
            <form onSubmit={handleCreateEscrow} className="panel-form">
              <div className="form-group">
                <label>Seller Address (Payout Destination)</label>
                <input 
                  type="text" 
                  value={sellerAddressInput} 
                  onChange={(e) => setSellerAddressInput(e.target.value)} 
                  placeholder="0x..." 
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Locked Collateral Amount (GEN)</label>
                <div className="input-container">
                  <input 
                    type="text" 
                    value={depositInput} 
                    onChange={(e) => setDepositInput(e.target.value)} 
                    placeholder="10.0" 
                    required
                  />
                  <span className="input-unit">GEN</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || !address} 
                className="btn-cyber-primary"
              >
                {loading ? <RotateCw size={16} className="animate-spin" /> : 'Deploy Locked Escrow'}
              </button>
            </form>
          </div>

          {/* Sandbox presets */}
          <div className="cyber-panel">
            <h2 className="panel-title">
              <Scale size={16} /> Forensic Presets (Sandbox)
            </h2>
            <p className="preset-section-desc">
              Select an expectation/reality dispute profile to test on-chain AI comparisons:
            </p>
            <div className="preset-list">
              <div onClick={() => loadPreset('exit_scam')} className="preset-card">
                <div className="preset-header">
                  <span className="preset-title">exit rug pull</span>
                  <span className="preset-badge scam">REFUND (SCAM)</span>
                </div>
                <p className="preset-desc">
                  Store page fails to load (404/deleted) + buyer forum post complaining of non-delivery exit scam.
                </p>
              </div>

              <div onClick={() => loadPreset('counterfeit')} className="preset-card">
                <div className="preset-header">
                  <span className="preset-title">Counterfeit Goods</span>
                  <span className="preset-badge scam">REFUND (SCAM)</span>
                </div>
                <p className="preset-desc">
                  Store claims genuine Italian full-grain leather + review confirms cheap PU polyester plastic receipt.
                </p>
              </div>

              <div onClick={() => loadPreset('legit')} className="preset-card">
                <div className="preset-header">
                  <span className="preset-title">Legitimate Product</span>
                  <span className="preset-badge safe">RELEASE (SAFE)</span>
                </div>
                <p className="preset-desc">
                  Canvas shoes advertised vs buyer complaining about delay, but shoes are correct.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right column - Dispute & Forensics Panel */}
        <section className="workspace-col">
          
          {/* Active Escrows Registry */}
          <div className="cyber-panel">
            <div className="registry-header">
              <h2>
                <Coins size={16} /> Escrow Registry
              </h2>
              <button 
                onClick={fetchEscrowsState} 
                disabled={loading || !contractAddress}
                className="btn-cyber-secondary"
                style={{ padding: '4px 10px', fontSize: '10px' }}
              >
                <RotateCw size={10} className={loading ? 'animate-spin' : ''} /> Refresh Ledger
              </button>
            </div>

            {escrows.length === 0 ? (
              <div className="registry-empty">
                <p className="registry-empty-text">No Escrows Deployed</p>
                <p className="registry-empty-subtext">Authenticate wallet and deploy an escrow on the left.</p>
              </div>
            ) : (
              <div className="registry-list">
                {escrows.map((e) => (
                  <div 
                    key={e.id}
                    onClick={() => setSelectedEscrowId(e.id)}
                    className={`registry-item ${
                      Number(selectedEscrowId) === Number(e.id) ? 'active' : ''
                    }`}
                  >
                    <div className="item-header">
                      <span className="item-title">Vault ID #{e.id}</span>
                      {getStatusBadge(e.status)}
                    </div>
                    <div className="item-details">
                      <span>Buyer: {truncateAddr(e.buyer)}</span>
                      <span>Seller: {truncateAddr(e.seller)}</span>
                      <span className="item-amount">{formatGen(e.amount)} GEN</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Escrow Workspace */}
            {activeEscrow && (
              <div className="workspace-divider">
                
                {/* Details Banner */}
                <div className="workspace-banner">
                  <div>
                    <h3 className="workspace-title">Inspection workspace: ID #{activeEscrow.id}</h3>
                    <span className="workspace-seller">Seller Address: {activeEscrow.seller}</span>
                  </div>
                  <div className="workspace-payout-box">
                    <span className="workspace-payout-label">Vault Payout</span>
                    <span className="workspace-payout-value">{formatGen(activeEscrow.amount)} GEN</span>
                  </div>
                </div>

                {/* Dispute Trigger & Forensics form */}
                {activeEscrow.status === 'ACTIVE' && (
                  <div className="dispute-form-panel">
                    <h4 className="dispute-form-title">
                      <ShieldAlert size={14} /> Open Dispute / Submit Forensic URLs
                    </h4>
                    
                    <form onSubmit={handleOpenDispute} className="panel-form">
                      <div className="form-group">
                        <label>Store URL (Expectation product claims)</label>
                        <input 
                          type="url" 
                          value={storeUrlInput} 
                          onChange={(e) => setStoreUrlInput(e.target.value)} 
                          placeholder="https://scammer-store.com/premium-leather-jacket"
                          required
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Review URL (Reality product complaints)</label>
                        <input 
                          type="url" 
                          value={reviewUrlInput} 
                          onChange={(e) => setReviewUrlInput(e.target.value)} 
                          placeholder="https://reddit.com/r/dropshipping/comments/hype_scam"
                          required
                        />
                      </div>

                      <div className="dispute-btn-group">
                        <button 
                          type="submit" 
                          disabled={loading || address !== activeEscrow.buyer.toLowerCase()}
                          className="btn-cyber-danger"
                          title={address !== activeEscrow.buyer ? "Only designated buyer can open dispute" : ""}
                        >
                          Trigger AI Forensic Scan
                        </button>
                        
                        <button 
                          type="button"
                          onClick={() => handleReleaseEscrow(activeEscrow.id)}
                          disabled={loading || address !== activeEscrow.buyer.toLowerCase()}
                          className="btn-cyber-secondary"
                          title="Buyer approves product, releases payments to seller"
                        >
                          Release Payout
                        </button>
                      </div>
                      
                      {address !== activeEscrow.buyer.toLowerCase() && (
                        <p className="dispute-warning-text">
                          <AlertTriangle size={10} /> Authorized address is not the escrow buyer ({truncateAddr(activeEscrow.buyer)})
                        </p>
                      )}
                    </form>
                  </div>
                )}

                {/* Dispute Evaluation / Pending consensus */}
                {activeEscrow.status === 'DISPUTED' && (
                  <div className="dispute-loader-panel">
                    <div className="hex-loader"></div>
                    <div style={{ zIndex: 10 }}>
                      <h4 className="dispute-loader-title">AI Forensic Consensus in Progress</h4>
                      <p className="dispute-loader-desc">
                        Consensus nodes are rendering store expectation URLs and reality review URLs, executing LLM evaluation.
                      </p>
                      <div className="dispute-loader-links">
                        {activeEscrow.store_url && (
                          <a href={activeEscrow.store_url} target="_blank" rel="noreferrer" className="dispute-loader-link">
                            Store Page <ExternalLink size={8} />
                          </a>
                        )}
                        {activeEscrow.review_url && (
                          <a href={activeEscrow.review_url} target="_blank" rel="noreferrer" className="dispute-loader-link">
                            Review page <ExternalLink size={8} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Completed Scan Report */}
                {(activeEscrow.status === 'REFUNDED' || activeEscrow.status === 'RELEASED' || activeEscrow.status === 'FAILED') && (
                  <div className="dispute-report-wrapper">
                    
                    {/* Visual Comparison Split Screen */}
                    <div className="split-viewer">
                      
                      {/* Store expectation */}
                      <div className="viewer-pane">
                        <div className="crosshair-corner ch-tl"></div>
                        <div className="crosshair-corner ch-tr"></div>
                        <div className="crosshair-corner ch-bl"></div>
                        <div className="crosshair-corner ch-br"></div>
                        
                        {activeEscrow.status === 'REFUNDED' && <div className="scanning-bar bar-scam"></div>}
                        {activeEscrow.status === 'RELEASED' && <div className="scanning-bar bar-safe"></div>}

                        <div className="pane-title">
                          <span>[ EXPECTATION STORE ]</span>
                          <Eye size={12} className="header-logo-icon" />
                        </div>
                        <div className="viewer-pane-text">
                          <p className="viewer-pane-meta">URL: {activeEscrow.store_url}</p>
                          <p>
                            "Analyzing product landing page, checking product descriptions, materials claims, and storefront legitimacy benchmarks..."
                          </p>
                          {activeEscrow.status === 'REFUNDED' && (
                            <p className="viewer-pane-alert scam">
                              {activeEscrow.store_url.includes('404') 
                                ? '🚩 SITE SHUTDOWN / EXIT RUG: STORE DELETED (404 ERROR DETECTED)' 
                                : '🚩 SPECIFICATION MISREPRESENTATION FLAGGED'}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Review reality */}
                      <div className="viewer-pane">
                        <div className="crosshair-corner ch-tl"></div>
                        <div className="crosshair-corner ch-tr"></div>
                        <div className="crosshair-corner ch-bl"></div>
                        <div className="crosshair-corner ch-br"></div>

                        {activeEscrow.status === 'REFUNDED' && <div className="scanning-bar bar-scam"></div>}
                        {activeEscrow.status === 'RELEASED' && <div className="scanning-bar bar-safe"></div>}

                        <div className="pane-title">
                          <span>[ REALITY REVIEW ]</span>
                          <Search size={12} className="header-logo-icon" />
                        </div>
                        <div className="viewer-pane-text">
                          <p className="viewer-pane-meta">URL: {activeEscrow.review_url}</p>
                          <p>
                            "Scraped complaints data, Reddit/forum threads, checking received goods photos documentation references..."
                          </p>
                          {activeEscrow.status === 'REFUNDED' && (
                            <p className="viewer-pane-alert scam">
                              🚩 EVIDENCE CORROBORATED: Buyer received item differing drastically from expectation or no delivery.
                            </p>
                          )}
                        </div>

                        {/* Stamp overlay */}
                        {activeEscrow.status === 'REFUNDED' && (
                          <div className="evidence-stamp stamp-scam">[ SCAM DETECTED ]</div>
                        )}
                        {activeEscrow.status === 'RELEASED' && (
                          <div className="evidence-stamp stamp-safe">[ PRODUCT SAFE ]</div>
                        )}
                      </div>
                    </div>

                    {/* Bullshit Meter & Diagnostic report */}
                    <div className="metrics-section">
                      
                      {/* Bullshit Meter */}
                      <div className="bullshit-meter-container">
                        <div 
                          className="gauge-wrapper" 
                          style={{ '--score-val': activeEscrow.discrepancy_score }}
                        >
                          <div className="gauge-body"></div>
                          <div className={`gauge-fill ${activeEscrow.status === 'REFUNDED' ? 'scam' : 'safe'}`}></div>
                          <div className="gauge-center-text">
                            <div className="gauge-number">{activeEscrow.discrepancy_score}%</div>
                            <div className="gauge-label">BULLSHIT METER</div>
                          </div>
                        </div>
                      </div>

                      {/* Diagnostic Report */}
                      <div className="report-panel">
                        <div className="report-header">
                          <span className="report-title">
                            <Terminal size={12} /> Forensic Diagnostic Report
                          </span>
                          <span className="report-meta">Consensus Nodes: 100% AGREE</span>
                        </div>
                        <div className="report-text">
                          <p>{typedAnalysis || activeEscrow.qa_analysis}</p>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Logs terminal */}
          <div className="terminal-panel">
            <h3 className="terminal-header">
              <Activity size={12} /> Core Scanner Logs
            </h3>
            <div className="terminal-body">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className="terminal-line">
                  <span className="terminal-time">[{log.time}]</span>
                  <span className="terminal-text">{log.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>RealityCheck Escrow • GenLayer Studios Decentralized Application Integration</p>
      </footer>
    </div>
  );
}
