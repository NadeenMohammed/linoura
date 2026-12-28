import { useEffect, useState } from 'react';
import { DownloadCloud, Upload } from 'lucide-react';
import { adminApi } from '../../services/api';

export function AdminImportPage() {
  const [jobs, setJobs] = useState([]);
  const [url, setUrl] = useState('https://linorauae.com');
  const [importImages, setImportImages] = useState(false);
  const [running, setRunning] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const loadJobs = () => {
    adminApi.get('/imports').then((res) => setJobs(res.data.data || [])).catch(() => {});
  };

  useEffect(() => { loadJobs(); }, []);

  const runRemote = async (e) => {
    e.preventDefault();
    setRunning(true);
    setResultMsg('');
    try {
      const res = await adminApi.post('/imports/remote', { url, importImages, maxPages: 10 });
      const j = res.data.data;
      setResultMsg(`Job #${j.id} finished (${j.status}): discovered ${j.totalDiscovered}, imported ${j.importedCount}, updated ${j.updatedCount}, failed ${j.failedCount}.`);
      loadJobs();
    } catch (err) {
      setResultMsg(err.response?.data?.message || 'Remote import failed');
    } finally {
      setRunning(false);
    }
  };

  const runFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRunning(true);
    setResultMsg('');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await adminApi.post('/imports/file', fd);
      const j = res.data.data;
      setResultMsg(`File import #${j.id} (${j.status}): discovered ${j.totalDiscovered}, imported ${j.importedCount}, updated ${j.updatedCount}, duplicates ${j.duplicateCount}.`);
      loadJobs();
    } catch (err) {
      setResultMsg(err.response?.data?.message || 'File import failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <div className="sln-eyebrow">Catalog Sync</div>
        <h1 className="sln-section-title m-0" style={{ fontSize: 32 }}>Import Products</h1>
      </div>

      {resultMsg && <div className="alert alert-dark rounded-0">{resultMsg}</div>}

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <form onSubmit={runRemote} className="sln-admin-card h-100">
            <h5 className="sln-eyebrow mb-3">Remote Storefront Sync</h5>
            <p className="text-muted" style={{ fontSize: 13 }}>
              Fetches accessible paginated product records (<code>/products.json</code>). If the target blocks automated access, no items are silently skipped — the job logs the exact status so you can use CSV/JSON upload.
            </p>
            <input className="sln-input mb-3" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://linorauae.com" />
            <label className="d-flex align-items-center gap-2 mb-3" style={{ fontSize: 13 }}>
              <input type="checkbox" checked={importImages} onChange={(e) => setImportImages(e.target.checked)} />
              Import remote image URLs (enable only when authorized)
            </label>
            <button type="submit" disabled={running} className="btn-sln-primary">
              <DownloadCloud size={15} /> {running ? 'Importing...' : 'Run Remote Import'}
            </button>
          </form>
        </div>

        <div className="col-lg-6">
          <div className="sln-admin-card h-100">
            <h5 className="sln-eyebrow mb-3">CSV / JSON Import Workflow</h5>
            <p className="text-muted" style={{ fontSize: 13 }}>
              Upload a Shopify-compatible CSV export or structured JSON catalog file. Supports duplicate detection by source URL, source product ID, or slug.
            </p>
            <label className="btn-sln-outline mt-2" style={{ cursor: 'pointer' }}>
              <Upload size={15} /> {running ? 'Processing...' : 'Upload CSV or JSON File'}
              <input type="file" hidden accept=".csv,.json" onChange={runFile} disabled={running} />
            </label>
          </div>
        </div>
      </div>

      <div className="sln-admin-card">
        <h5 className="sln-eyebrow mb-3">Import Reports &amp; History</h5>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr>
                <th>Job</th><th>Source</th><th>Status</th><th>Categories</th>
                <th>Discovered</th><th>Imported</th><th>Updated</th><th>Duplicates</th>
                <th>Missing Img</th><th>Review</th><th>Failed</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>#{j.id}</td>
                  <td>{j.source}</td>
                  <td><span className="badge bg-light text-dark border rounded-0">{j.status}</span></td>
                  <td>{j.totalCategories}</td>
                  <td>{j.totalDiscovered}</td>
                  <td className="text-success">{j.importedCount}</td>
                  <td>{j.updatedCount}</td>
                  <td>{j.duplicateCount}</td>
                  <td>{j.missingImages}</td>
                  <td>{j.needsReview}</td>
                  <td className="text-danger">{j.failedCount}</td>
                </tr>
              ))}
              {jobs.length === 0 && <tr><td colSpan={11} className="text-muted">No import jobs recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
