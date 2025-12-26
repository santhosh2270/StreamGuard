import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Video, Upload, Shield, Zap, Play, ArrowRight } from 'lucide-react';

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--primary)/0.1),transparent_50%)]" />
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <nav className="flex items-center justify-between mb-20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                <Video className="h-6 w-6 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">VideoStream</span>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <Button asChild variant="glow">
                  <Link to="/dashboard">Dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="ghost">
                    <Link to="/auth">Sign In</Link>
                  </Button>
                  <Button asChild variant="glow">
                    <Link to="/auth">Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>

          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
              Upload. Process.
              <br />
              <span className="text-gradient">Stream Securely.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Professional video platform with AI-powered sensitivity analysis, 
              real-time processing, and secure streaming.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild variant="glow" size="xl">
                <Link to={user ? '/dashboard' : '/auth'}>
                  Start Uploading
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Upload, title: 'Easy Upload', desc: 'Drag & drop video upload with progress tracking' },
            { icon: Shield, title: 'AI Analysis', desc: 'Automatic content sensitivity detection' },
            { icon: Zap, title: 'Fast Streaming', desc: 'HTTP range requests for smooth playback' },
          ].map((feature, i) => (
            <div key={i} className="glass-card p-8 text-center glow-border">
              <div className="p-4 bg-primary/10 rounded-xl inline-flex mb-6">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
