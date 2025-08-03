/**
 * Unified TypeScript type definitions for CNC Chip Carving Design System v2.0
 * Shared between design program and fusion plugin
 */

export interface Point2D {
  x: number;
  y: number;
}

export type SweepDirection = 'cw' | 'ccw';

export interface DesignMetadata {
  name?: string;
  author?: string;
  created?: string;
  modified?: string;
  description?: string;
}

export interface BackgroundImage {
  id: string;
  imageData: string;
  position: Point2D;
  rotation: number;
  scale: number;
  opacity: number;
  naturalWidth: number;
  naturalHeight: number;
}

export interface BaseShape {
  type: 'LEAF' | 'TRI_ARC';
  id?: string;
}

export interface LeafShape extends BaseShape {
  type: 'LEAF';
  vertices: [Point2D, Point2D];
  radius: number;
}

export interface TriArcShape extends BaseShape {
  type: 'TRI_ARC';
  vertices: [Point2D, Point2D, Point2D];
  curvatures: [number, number, number];
}

export type Shape = LeafShape | TriArcShape;

export interface Design {
  version: '2.0';
  metadata?: DesignMetadata;
  shapes: Shape[];
  backgroundImages?: BackgroundImage[];
}

// Type guards for runtime type checking
export function isLeafShape(shape: Shape): shape is LeafShape {
  return shape.type === 'LEAF';
}

export function isTriArcShape(shape: Shape): shape is TriArcShape {
  return shape.type === 'TRI_ARC';
}

// Validation helpers
export function validateLeafShape(shape: unknown): shape is LeafShape {
  return (
    typeof shape === 'object' &&
    shape !== null &&
    (shape as Record<string, unknown>).type === 'LEAF' &&
    Array.isArray((shape as Record<string, unknown>).vertices) &&
    ((shape as Record<string, unknown>).vertices as unknown[]).length === 2 &&
    typeof (shape as Record<string, unknown>).radius === 'number' &&
    ((shape as Record<string, unknown>).radius as number) > 0
  );
}

export function validateTriArcShape(shape: unknown): shape is TriArcShape {
  return (
    typeof shape === 'object' &&
    shape !== null &&
    (shape as Record<string, unknown>).type === 'TRI_ARC' &&
    Array.isArray((shape as Record<string, unknown>).vertices) &&
    ((shape as Record<string, unknown>).vertices as unknown[]).length === 3 &&
    Array.isArray((shape as Record<string, unknown>).curvatures) &&
    ((shape as Record<string, unknown>).curvatures as unknown[]).length === 3
  );
}

export function validateShape(shape: unknown): shape is Shape {
  return validateLeafShape(shape) || validateTriArcShape(shape);
}