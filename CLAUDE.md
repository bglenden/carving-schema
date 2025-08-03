# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the schema repository for a CNC chip carving design system. It provides shared TypeScript type definitions and JSON schema for data exchange between a web-based designer application and a Fusion 360 plugin for toolpath generation.

## Core Architecture

The system uses a vertex-based geometry model with two primary shape types:
- **LeafShape**: Two vertices with a radius parameter (default radius factor: 0.65)
- **TriArcShape**: Three vertices with three curvature parameters (default bulge: -0.125)

Key architectural decisions:
- Schema version 2.0 uses unified vertex-based geometry
- All shapes have unique IDs for tracking
- Background images are supported for design tracing
- Constants are shared across TypeScript and C++ implementations via code generation

## Build and Development Commands

```bash
# Build TypeScript types
npm run build

# Validate design files against schema
npm run validate

# Generate constants for dependent projects
npm run generate-constants

# Before publishing
npm run prepublishOnly
```

## Code Generation

The `generate-constants.cjs` script generates code for dependent projects:
- TypeScript output: `../design_program/src/core/SharedConstants.ts`
- C++ output: `../fusion_plugin_cpp/include/core/SharedConstants.h`

Constants are defined in `constants.json` and include geometry parameters, rendering settings, and tolerances.

## Cross-Validation

The `cross-validation.cjs` script compares TypeScript and C++ geometry algorithm outputs to ensure consistency across implementations. Test cases cover various leaf and tri-arc configurations.

## Related Repositories

- **carving-designer**: Web-based design application (consumes this schema)
- **carving-fusion**: Fusion 360 plugin for toolpath generation (consumes this schema)

## Key Files

- `types.ts`: TypeScript type definitions with validation helpers
- `design-schema-v2.json`: JSON Schema for validation
- `constants.json`: Shared configuration values
- `cross-validation.cjs`: Cross-platform validation suite