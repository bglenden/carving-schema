# Carving Schema

Shared schema and type definitions for the CNC carving design system.

## Overview

This package provides the common data format and TypeScript type definitions used to exchange design information between the carving designer application and the Fusion 360 plugin.

## Contents

- `design-schema-v2.json` - JSON Schema definition for carving design files
- `types.ts` - TypeScript type definitions
- `constants.json` - Shared constants and configuration values
- `cross-validation.cjs` - Validation utilities for design files
- `generate-constants.cjs` - Code generation utilities

## Installation

```bash
npm install @carving/schema
```

## Usage

### TypeScript
```typescript
import { LeafShape, TriArcShape, Design } from '@carving/schema';
```

### Validation
```javascript
const validator = require('@carving/schema/cross-validation.cjs');
const isValid = validator.validate(designData);
```

## Related Projects

- [carving-designer](https://github.com/bglenden/carving-designer) - Web-based design application
- [carving-fusion](https://github.com/bglenden/carving-fusion) - Fusion 360 plugin for toolpath generation

## Schema Version

Current version: 2.0

The schema uses semantic versioning for compatibility tracking.

## License

MIT