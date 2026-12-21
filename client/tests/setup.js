// Runs before every test file.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// The simulated browser may lack dialog support, so provide the one method we use.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute('open', '');
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
