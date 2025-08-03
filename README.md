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

### For Production
```bash
npm install @carving/schema
```

### For Local Development
When developing locally with this schema package:

1. In this schema repository:
```bash
npm install
npm run build
npm link
```

2. In your consuming project:
```bash
npm link @carving/schema
```

## Usage

### TypeScript Types
```typescript
// Import types
import { 
  LeafShape, 
  TriArcShape, 
  Shape,
  Design,
  Point2D,
  BackgroundImage,
  DesignMetadata,
  SweepDirection
} from '@carving/schema';

// Import type guards
import { 
  isLeafShape, 
  isTriArcShape,
  validateShape,
  validateLeafShape,
  validateTriArcShape
} from '@carving/schema';

// Example usage
const shape: Shape = {
  type: 'LEAF',
  vertices: [{x: 0, y: 0}, {x: 10, y: 0}],
  radius: 6.5
};

if (isLeafShape(shape)) {
  console.log('Leaf radius:', shape.radius);
}
```

### Shared Constants
```javascript
// Import constants for geometry calculations
const constants = require('@carving/schema/constants.json');

// Access geometry constants
const leafRadiusFactor = constants.geometry.leaf.defaultRadiusFactor; // 0.65
const triArcBulge = constants.geometry.triarc.defaultBulge; // -0.125
const epsilon = constants.geometry.epsilon.tolerance; // 1e-9

// Access rendering constants
const strokeWidth = constants.rendering.defaultStrokeWidth; // 2.0
const hitTolerance = constants.rendering.hitTestTolerance; // 5.0
```

### JSON Schema Validation
```javascript
// Load the schema
const schema = require('@carving/schema/design-schema-v2.json');

// Use with a JSON Schema validator like ajv
const Ajv = require('ajv');
const ajv = new Ajv();
const validate = ajv.compile(schema);

const design = {
  version: '2.0',
  shapes: [
    {
      type: 'LEAF',
      vertices: [{x: 0, y: 0}, {x: 10, y: 0}],
      radius: 6.5
    }
  ]
};

if (validate(design)) {
  console.log('Design is valid');
} else {
  console.log('Validation errors:', validate.errors);
}
```

### Cross-Validation Utilities
```javascript
const validator = require('@carving/schema/cross-validation.cjs');
const isValid = validator.validate(designData);
```

### Code Generation
If you need to generate constants for C++ or other languages:
```bash
node node_modules/@carving/schema/generate-constants.cjs
```
This will generate:
- TypeScript constants in `../design_program/src/core/SharedConstants.ts`
- C++ constants in `../fusion_plugin_cpp/include/core/SharedConstants.h`

## Related Projects

- [carving-designer](https://github.com/bglenden/carving-designer) - Web-based design application
- [carving-fusion](https://github.com/bglenden/carving-fusion) - Fusion 360 plugin for toolpath generation

## Schema Version

Current version: 2.0

The schema uses semantic versioning for compatibility tracking.

## License

MIT