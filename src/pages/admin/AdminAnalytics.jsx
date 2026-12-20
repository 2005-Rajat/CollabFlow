import { useEffect, useState } from "react";
import { Database, Download, ShieldCheck } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { getDiscoveryStatus } from "../../services/discoveryApi";

export default function AdminAnalytics() {
  const [provider, setProvider] = useState(null); const [error, setError] = useState("");
  useEffect(() => { getDiscoveryStatus().then(setProvider).catch(e => setError(e.message)); }, []);
  return <WorkspaceLayout area="admin"><main className="page-container">
    <header className="page-header"><div><span className="eyebrow">Platform operations</span><h1>Data sources & audit</h1><p>Connector health reported by configured backend integrations.</p></div>
      <button className="btn-secondary" disabled title="Audit log export is not connected to a persisted audit API yet"><Download size={15}/>Audit export unavailable</button>
    </header>
    {error&&<p role="alert" className="panel p-4">Could not load provider status: {error}</p>}
    <section className="panel p-5 mt-5"><div className="flex items-center gap-2"><Database/><h2>Creator discovery provider</h2></div>
      <dl className="grid sm:grid-cols-2 gap-4 mt-4"><div><dt>Provider</dt><dd>{provider?.provider||"influData Social API"}</dd></div><div><dt>Connection</dt><dd>{provider?.connected?"Configured":"Not configured"}</dd></div><div><dt>Plan status</dt><dd>{provider?.plan||"Checking"}</dd></div><div><dt>Last successful search</dt><dd>{provider?.lastSuccessfulSync?new Date(provider.lastSuccessfulSync).toLocaleString():"No successful search recorded"}</dd></div></dl>
      <p className="mt-4">{provider?.message||"Loading provider status…"}</p>
    </section>
    <section className="panel p-5 mt-4"><div className="flex items-center gap-2"><ShieldCheck/><h2>Audit records</h2></div><p className="mt-3">Persistent audit-event storage and export are not connected yet.</p></section>
  </main></WorkspaceLayout>;
}
