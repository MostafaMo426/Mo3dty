// RuleTester coverage for the layer-boundaries ESLint rule.
// Runs under vitest; each case uses an absolute filename inside src/ so the
// rule resolves layers exactly as it does during a real lint run.
import path from 'node:path';
import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import layerBoundariesPlugin from './layer-boundaries.mjs';

const rule = layerBoundariesPlugin.rules.boundaries;
const abs = (p) => path.resolve(p);

const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: 2022, sourceType: 'module' },
});

describe('layer-boundaries rule', () => {
  // RuleTester spins up ESLint per case — CPU-heavy, so it gets a
  // wider timeout than the 5s default to stay reliable under load.
  it('accepts allowed imports and rejects every forbidden direction', { timeout: 20000 }, () => {
    ruleTester.run('boundaries', rule, {
      valid: [
        // domain may import domain and node: builtins only
        { code: 'import { egp } from "./money";', filename: abs('src/domain/rules/booking.ts') },
        { code: 'import { x } from "node:crypto";', filename: abs('src/domain/rules/ids.ts') },
        // a domain test file may import the test runner
        { code: 'import { it } from "vitest";', filename: abs('src/domain/rules/money.test.ts') },
        // features may import domain, data, lib, components and themselves
        { code: 'import { q } from "@/domain/rules/money";', filename: abs('src/features/market/screens/list.tsx') },
        { code: 'import { q } from "@/data/listings";', filename: abs('src/features/market/screens/list.tsx') },
        { code: 'import { q } from "./card";', filename: abs('src/features/market/components/card.tsx') },
        // app may import features, components, lib, domain — never data
        { code: 'import { q } from "@/features/market/screens/list";', filename: abs('src/app/page.tsx') },
        { code: 'import { q } from "@/lib/app-name";', filename: abs('src/app/layout.tsx') },
        // data may import domain, lib and server-only / next/cache
        { code: 'import { q } from "@/domain/rules/money";', filename: abs('src/data/listings.ts') },
        { code: 'import "server-only";', filename: abs('src/data/listings.ts') },
        { code: 'import { q } from "next/cache";', filename: abs('src/data/listings.ts') },
        // components may import lib, domain and themselves
        { code: 'import { q } from "@/lib/format-date";', filename: abs('src/components/button.tsx') },
        // only lib (the i18n helper) may read the message catalogs
        { code: 'import ar from "@/messages/ar.json";', filename: abs('src/lib/i18n.ts') },
      ],
      invalid: [
        // the acceptance case: domain importing data fails and names the rule
        {
          code: 'import { prisma } from "@/data/db";',
          filename: abs('src/domain/rules/booking.ts'),
          errors: [{ message: /domain-imports-nothing-outward/ }],
        },
        // domain and lib take no packages at all — not even zod or react-query
        {
          code: 'import { z } from "zod";',
          filename: abs('src/domain/rules/money.ts'),
          errors: [{ message: /domain-imports-node-builtins-only/ }],
        },
        {
          code: 'import { useQuery } from "@tanstack/react-query";',
          filename: abs('src/lib/format-date.ts'),
          errors: [{ message: /lib-imports-node-builtins-only/ }],
        },
        // app never imports data directly
        {
          code: 'import { prisma } from "@/data/db";',
          filename: abs('src/app/page.tsx'),
          errors: [{ message: /app-allowed-imports/ }],
        },
        // a feature never imports another feature's internals
        {
          code: 'import { q } from "@/features/admin/panels/users";',
          filename: abs('src/features/market/screens/list.tsx'),
          errors: [{ message: /feature-imports-no-other-feature/ }],
        },
        {
          code: 'import { q } from "../../admin/panels/users";',
          filename: abs('src/features/market/screens/list.tsx'),
          errors: [{ message: /feature-imports-no-other-feature/ }],
        },
        // features and app may not reach into each other the wrong way
        {
          code: 'import { q } from "@/app/page";',
          filename: abs('src/features/market/screens/list.tsx'),
          errors: [{ message: /feature-allowed-imports/ }],
        },
        // data may not import UI/framework code
        {
          code: 'import React from "react";',
          filename: abs('src/data/listings.ts'),
          errors: [{ message: /data-imports-nothing-framework/ }],
        },
        // components may not call data or features
        {
          code: 'import { q } from "@/data/listings";',
          filename: abs('src/components/button.tsx'),
          errors: [{ message: /components-allowed-imports/ }],
        },
        // nothing imports messages/ directly — strings come through lib
        {
          code: 'import ar from "@/messages/ar.json";',
          filename: abs('src/features/market/screens/list.tsx'),
          errors: [{ message: /feature-allowed-imports/ }],
        },
      ],
    });
  });
});
