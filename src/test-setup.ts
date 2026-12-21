// Vitest setup for React component tests: unmounts the tree after every
// test so renders never leak into each other.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);
