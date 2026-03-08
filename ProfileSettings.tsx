@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

/* Metropolis Font - UMak Branding */
@font-face {
  font-family: 'Metropolis';
  src: url('https://fonts.cdnfonts.com/s/30294/Metropolis-Regular.woff') format('woff');
  font-weight: 400;
  font-style: normal;
}

@font-face {
  font-family: 'Metropolis';
  src: url('https://fonts.cdnfonts.com/s/30294/Metropolis-Medium.woff') format('woff');
  font-weight: 500;
  font-style: normal;
}

@font-face {
  font-family: 'Metropolis';
  src: url('https://fonts.cdnfonts.com/s/30294/Metropolis-SemiBold.woff') format('woff');
  font-weight: 600;
  font-style: normal;
}

@font-face {
  font-family: 'Metropolis';
  src: url('https://fonts.cdnfonts.com/s/30294/Metropolis-Bold.woff') format('woff');
  font-weight: 700;
  font-style: normal;
}

@font-face {
  font-family: 'Metropolis';
  src: url('https://fonts.cdnfonts.com/s/30294/Metropolis-ExtraBold.woff') format('woff');
  font-weight: 800;
  font-style: normal;
}

/* Marcellus Font - UMak Branding */
@import url('https://fonts.googleapis.com/css2?family=Marcellus&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* UMak Brand Colors - Light Mode (Brighter, Less Gloomy) */
    --background: 210 40% 98%;
    --foreground: 222 47% 11%;
    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;
    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;
    
    /* UMak Blue - Brighter */
    --primary: 210 100% 45%;
    --primary-foreground: 0 0% 100%;
    
    --secondary: 210 40% 96%;
    --secondary-foreground: 222 47% 11%;
    --muted: 210 40% 96%;
    --muted-foreground: 215 16% 47%;
    --accent: 210 100% 45%;
    --accent-foreground: 0 0% 100%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
    --border: 214 32% 91%;
    --input: 214 32% 91%;
    --ring: 210 100% 45%;
    --radius: 1rem;
    
    /* Custom UMak Colors - Brighter Palette */
    --umak-blue: 210 100% 45%;
    --umak-navy: 220 60% 25%;
    --umak-gold: 43 100% 50%;
    --umak-light: 210 40% 98%;
    --umak-success: 142 76% 45%;
    --umak-warning: 38 92% 55%;
    --umak-error: 0 84% 60%;
    --umak-pwd: 38 92% 55%;
    
    /* Sidebar */
    --sidebar-background: 0 0% 100%;
    --sidebar-foreground: 222 47% 11%;
    --sidebar-primary: 210 100% 45%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 210 40% 96%;
    --sidebar-accent-foreground: 222 47% 11%;
    --sidebar-border: 214 32% 91%;
    --sidebar-ring: 210 100% 45%;
  }

  .dark {
    /* UMak Brand Colors - Dark Mode (Vibrant, Not Gloomy) */
    --background: 220 30% 8%;
    --foreground: 210 40% 98%;
    --card: 220 25% 12%;
    --card-foreground: 210 40% 98%;
    --popover: 220 25% 12%;
    --popover-foreground: 210 40% 98%;
    
    /* Brighter Blue for Dark Mode */
    --primary: 210 100% 55%;
    --primary-foreground: 0 0% 100%;
    
    --secondary: 220 20% 18%;
    --secondary-foreground: 210 40% 98%;
    --muted: 220 20% 18%;
    --muted-foreground: 215 20% 65%;
    --accent: 210 100% 55%;
    --accent-foreground: 0 0% 100%;
    --destructive: 0 62% 50%;
    --destructive-foreground: 0 0% 100%;
    --border: 220 20% 20%;
    --input: 220 20% 20%;
    --ring: 210 100% 55%;
    
    /* Sidebar */
    --sidebar-background: 220 25% 12%;
    --sidebar-foreground: 210 40% 98%;
    --sidebar-primary: 210 100% 55%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 220 20% 18%;
    --sidebar-accent-foreground: 210 40% 98%;
    --sidebar-border: 220 20% 20%;
    --sidebar-ring: 210 100% 55%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  
  html {
    scroll-behavior: smooth;
  }
  
  body {
    @apply bg-background text-foreground antialiased;
    font-family: 'Metropolis', 'Inter', system-ui, sans-serif;
  }
  
  h1, h2, h3, h4, h5, h6 {
    font-family: 'Marcellus', 'Metropolis', serif;
    font-weight: 400;
  }
  
  code, pre, .mono {
    font-family: 'JetBrains Mono', monospace;
  }
}

@layer components {
  /* Font Display Class */
  .font-display {
    font-family: 'Marcellus', serif;
  }
  
  .font-body {
    font-family: 'Metropolis', 'Inter', sans-serif;
  }
  
  /* Card Styles */
  .card-umak {
    @apply bg-card rounded-2xl border border-border shadow-lg;
  }
  
  .card-umak-lg {
    @apply bg-card rounded-2xl border border-border shadow-xl;
  }
  
  /* Button Styles */
  .btn-primary {
    @apply bg-primary text-primary-foreground hover:bg-primary/90 
           px-6 py-3 rounded-xl font-medium transition-all duration-200
           active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed;
  }
  
  .btn-outline {
    @apply border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground
           px-6 py-3 rounded-xl font-medium transition-all duration-200
           active:scale-[0.98];
  }
  
  /* Status Badges */
  .status-badge {
    @apply inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium;
  }
  
  .status-waiting {
    @apply bg-yellow-500/15 text-yellow-600 dark:text-yellow-400;
  }
  
  .status-serving {
    @apply bg-blue-500/15 text-blue-600 dark:text-blue-400;
  }
  
  .status-hold {
    @apply bg-orange-500/15 text-orange-600 dark:text-orange-400;
  }
  
  .status-completed {
    @apply bg-green-500/15 text-green-600 dark:text-green-400;
  }
  
  .status-cancelled {
    @apply bg-red-500/15 text-red-600 dark:text-red-400;
  }
  
  /* Counter Status */
  .counter-active {
    @apply bg-green-500;
  }
  
  .counter-idle {
    @apply bg-gray-400;
  }
  
  .counter-paused {
    @apply bg-yellow-500;
  }
  
  .counter-offline {
    @apply bg-red-500;
  }
  
  /* Dot Grid Pattern */
  .dot-grid {
    background-image: radial-gradient(circle, rgba(47,128,237,0.15) 1.5px, transparent 1.5px);
    background-size: 24px 24px;
  }
  
  .dark .dot-grid {
    background-image: radial-gradient(circle, rgba(96,165,250,0.12) 1.5px, transparent 1.5px);
  }
  
  /* Queue Number Display */
  .queue-number {
    @apply text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight;
    font-family: 'JetBrains Mono', monospace;
  }
  
  /* Form Styles */
  .form-input {
    @apply w-full px-4 py-3 rounded-xl border border-input bg-background
           focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary
           transition-all duration-200;
  }
  
  /* Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  ::-webkit-scrollbar-track {
    @apply bg-transparent;
  }
  
  ::-webkit-scrollbar-thumb {
    @apply bg-primary/20 rounded-full;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    @apply bg-primary/40;
  }
  
  /* Animations */
  @keyframes pulse-soft {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  
  .animate-pulse-soft {
    animation: pulse-soft 2s ease-in-out infinite;
  }
  
  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .animate-slide-up {
    animation: slide-up 0.5s ease-out forwards;
  }
  
  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  .animate-fade-in {
    animation: fade-in 0.3s ease-out forwards;
  }
  
  /* Glass Effect */
  .glass {
    @apply bg-white/90 dark:bg-black/60 backdrop-blur-xl;
  }
  
  /* Section Padding */
  .section-padding {
    @apply px-4 sm:px-6 lg:px-8 xl:px-12;
  }
  
  /* Container */
  .container-umak {
    @apply max-w-7xl mx-auto section-padding;
  }
  
  /* UMak Logo Styles */
  .umak-logo {
    @apply flex items-center gap-3;
  }
  
  .umak-logo-icon {
    @apply w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg;
  }
  
  .umak-logo-text {
    @apply flex flex-col;
  }
  
  .umak-logo-title {
    @apply font-display text-xl tracking-wide;
  }
  
  .umak-logo-subtitle {
    @apply text-xs text-muted-foreground font-body;
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
  
  .animation-delay-100 {
    animation-delay: 100ms;
  }
  
  .animation-delay-200 {
    animation-delay: 200ms;
  }
  
  .animation-delay-300 {
    animation-delay: 300ms;
  }
  
  .animation-delay-400 {
    animation-delay: 400ms;
  }
  
  /* Gradient Text */
  .gradient-text {
    @apply bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent;
  }
  
  /* Glow Effect */
  .glow {
    box-shadow: 0 0 20px hsl(var(--primary) / 0.3);
  }
  
  .dark .glow {
    box-shadow: 0 0 30px hsl(var(--primary) / 0.4);
  }
}

/* Print Styles for Tickets */
@media print {
  @page {
    size: 2in 2in;
    margin: 0;
  }
  
  body * {
    visibility: hidden;
  }
  
  .ticket-print,
  .ticket-print * {
    visibility: visible;
  }
  
  .ticket-print {
    position: absolute;
    left: 0;
    top: 0;
    width: 2in;
    height: 2in;
    padding: 0.25in;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  
  .no-print {
    display: none !important;
  }
}
