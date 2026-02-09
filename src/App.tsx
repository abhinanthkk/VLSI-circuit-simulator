import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Workspace from './components/Workspace';
import ControlPanel from './components/ControlPanel';
import WaveformViewer from './components/WaveformViewer';

function App() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-vlsi-bg text-vlsi-text font-sans">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        <main className="flex-1 flex flex-col relative">
          <Workspace />
          <WaveformViewer />
        </main>

        <ControlPanel />
      </div>
    </div>
  );
}

export default App;
