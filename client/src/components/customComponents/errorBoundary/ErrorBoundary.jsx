import React from 'react';
import styles from './errorBoundary.module.scss';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.container} role="alert">
          <div className={styles.wrapper}>
            <div className={styles.topRow}>
              <div className={styles.topLeft}>
                <h2>Something went wrong</h2>
              </div>
            </div>
            <div className={styles.middleRow}>
              <div className={styles.middleLeft}>
                <p>{this.state.message}</p>
              </div>
            </div>
            <div className={styles.bottomRow}>
              <div className={styles.bottomLeft}>
                <button type="button" onClick={this.handleReset}>
                  Recover View
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
