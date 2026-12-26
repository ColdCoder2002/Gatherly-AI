import { Component } from "react";

// Catches errors thrown while rendering, which would otherwise leave a blank page.
// React only supports this through a class component.
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-3xl">This page ran into a problem</h1>
        <p className="mt-3 text-muted">Reloading usually fixes it. Your bookings are safe.</p>
        <button className="btn btn-primary mt-6" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}

export default ErrorBoundary;
