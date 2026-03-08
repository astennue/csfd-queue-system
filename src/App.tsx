import { useEffect } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { QueueProvider } from '@/context/QueueContext';
import { Toaster } from '@/components/ui/sonner';
import MainRouter from '@/MainRouter';

function App() {
  useEffect(() => {
    // Register GSAP plugins
    const initGSAP = async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
    };
    initGSAP();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <QueueProvider>
          <MainRouter />
          <Toaster position="top-right" richColors />
        </QueueProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
