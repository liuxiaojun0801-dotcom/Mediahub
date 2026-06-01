import { createRoot } from 'react-dom/client';
import { DownloadTable } from '../components/DownloadTable';
import '../styles/style.css';

const container = document.getElementById('downloadPageAPP');
if (container) {
  const root = createRoot(container);
  root.render(<DownloadTable />);
}
