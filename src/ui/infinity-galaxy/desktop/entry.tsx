import { createRoot } from 'react-dom/client';
import '../../styles.css';
import { DesktopGame } from './DesktopGame';

const root = document.getElementById('game') ?? document.getElementById('root');
if (root) createRoot(root).render(<DesktopGame />);
