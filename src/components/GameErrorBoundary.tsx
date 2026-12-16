import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

interface GameErrorBoundaryProps {
  title?: string;
  children: React.ReactNode;
}

interface GameErrorBoundaryState {
  hasError: boolean;
  resetKey: number;
}

export class GameErrorBoundary extends React.Component<
  GameErrorBoundaryProps,
  GameErrorBoundaryState
> {
  declare props: Readonly<GameErrorBoundaryProps>;
  declare state: Readonly<GameErrorBoundaryState>;
  declare setState: (
    updater:
      | Partial<GameErrorBoundaryState>
      | ((prevState: Readonly<GameErrorBoundaryState>) => Partial<GameErrorBoundaryState>)
  ) => void;

  constructor(props: GameErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, resetKey: 0 };
  }

  static getDerivedStateFromError(): Partial<GameErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Game module recovered from runtime error:', error);
  }

  handleReset = () => {
    this.setState(prev => ({ hasError: false, resetKey: prev.resetKey + 1 }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-[860px] mx-auto p-8 rounded-3xl bg-[#0c0c10] border border-white/10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ff4d00]/15 border border-[#ff4d00]/40 text-[#ff4d00] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-architectural-display text-xl font-bold text-white">
            {this.props.title || 'Arcade Engine'} Recovered
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            The graphics context was interrupted. Re-initialize the arena below without losing your unlocked portfolio progress.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs inline-flex items-center gap-2 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-initialize Arena</span>
          </button>
        </div>
      );
    }

    return <React.Fragment key={this.state.resetKey}>{this.props.children}</React.Fragment>;
  }
}
