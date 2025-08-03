#!/usr/bin/env node

/**
 * Cross-validation test suite
 * Compares TypeScript and C++ geometry algorithm outputs
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Test configurations
const TEST_CASES = {
    leaf_shapes: [
        {
            name: "default_leaf",
            vertices: [{x: 0, y: 0}, {x: 10, y: 0}],
            expected_radius: 6.5  // 10 * 0.65
        },
        {
            name: "vertical_leaf", 
            vertices: [{x: 0, y: 0}, {x: 0, y: 8}],
            expected_radius: 5.2  // 8 * 0.65
        },
        {
            name: "diagonal_leaf",
            vertices: [{x: 0, y: 0}, {x: 6, y: 8}],
            expected_radius: 6.5  // 10 * 0.65 (distance = sqrt(36+64) = 10)
        }
    ],
    triarc_shapes: [
        {
            name: "default_triangle",
            vertices: [{x: 0, y: 0}, {x: 10, y: 0}, {x: 5, y: 8}],
            curvatures: [-0.125, -0.125, -0.125]
        },
        {
            name: "mixed_curvatures",
            vertices: [{x: 0, y: 0}, {x: 12, y: 0}, {x: 6, y: 10}],
            curvatures: [-0.2, -0.125, -0.001]
        },
        {
            name: "right_triangle",
            vertices: [{x: 0, y: 0}, {x: 6, y: 0}, {x: 0, y: 8}],
            curvatures: [-0.1, -0.1, -0.1]
        }
    ]
};

const EPSILON = 1e-9;

function generateTypeScriptTest() {
    const testCode = `
// Auto-generated cross-validation test
import { Leaf } from '../src/shapes/Leaf.js';
import { TriArc } from '../src/shapes/TriArc.js';

const test_results = {
    leaf_shapes: [],
    triarc_shapes: []
};

// Test Leaf shapes
${TEST_CASES.leaf_shapes.map(test => `
{
    const leaf = new Leaf(${JSON.stringify(test.vertices)}, ${test.expected_radius});
    const vertices = leaf.getVertices();
    const bounds = leaf.getBounds();
    const centroid = leaf.getCentroid();
    
    test_results.leaf_shapes.push({
        name: "${test.name}",
        radius: ${test.expected_radius},
        vertex_count: vertices.length,
        first_vertex: vertices[0] || null,
        last_vertex: vertices[vertices.length - 1] || null,
        bounds: bounds,
        centroid: centroid
    });
}`).join('')}

// Test TriArc shapes  
${TEST_CASES.triarc_shapes.map(test => `
{
    const triarc = new TriArc(${JSON.stringify(test.vertices)}, ${JSON.stringify(test.curvatures)});
    const vertices = triarc.getVertices();
    const bounds = triarc.getBounds();
    const centroid = triarc.getCentroid();
    
    test_results.triarc_shapes.push({
        name: "${test.name}",
        input_vertices: ${JSON.stringify(test.vertices)},
        curvatures: ${JSON.stringify(test.curvatures)},
        vertex_count: vertices.length,
        first_vertex: vertices[0] || null,
        last_vertex: vertices[vertices.length - 1] || null,
        bounds: bounds,
        centroid: centroid
    });
}`).join('')}

// Output results as JSON
console.log(JSON.stringify(test_results, null, 2));
`;

    return testCode;
}

function generateCppTest() {
    const testCode = `
#include <iostream>
#include <vector>
#include <iomanip>
#include <sstream>
#include "../include/geometry/Leaf.h"
#include "../include/geometry/TriArc.h"
#include "../include/geometry/Point2D.h"

using namespace ChipCarving;

int main() {
    std::ostringstream json;
    json << std::fixed << std::setprecision(10);
    json << "{\\n";
    json << "  \\"leaf_shapes\\": [\\n";
    
    // Test Leaf shapes
    ${TEST_CASES.leaf_shapes.map((test, index) => `
    {
        std::vector<Point2D> vertices = ${JSON.stringify(test.vertices).replace(/{"x":([^,]+),"y":([^}]+)}/g, '{$1, $2}')};
        Leaf leaf(vertices, ${test.expected_radius});
        auto result_vertices = leaf.getVertices();
        auto bounds = leaf.getBounds();
        auto centroid = leaf.getCentroid();
        
        json << "    {\\n";
        json << "      \\"name\\": \\"${test.name}\\",\\n";
        json << "      \\"radius\\": " << ${test.expected_radius} << ",\\n";
        json << "      \\"vertex_count\\": " << result_vertices.size() << ",\\n";
        if (!result_vertices.empty()) {
            json << "      \\"first_vertex\\": {\\"x\\": " << result_vertices[0].x << ", \\"y\\": " << result_vertices[0].y << "},\\n";
            json << "      \\"last_vertex\\": {\\"x\\": " << result_vertices.back().x << ", \\"y\\": " << result_vertices.back().y << "},\\n";
        } else {
            json << "      \\"first_vertex\\": null,\\n";
            json << "      \\"last_vertex\\": null,\\n";
        }
        json << "      \\"bounds\\": {\\"min\\": {\\"x\\": " << bounds.first.x << ", \\"y\\": " << bounds.first.y 
             << "}, \\"max\\": {\\"x\\": " << bounds.second.x << ", \\"y\\": " << bounds.second.y << "}},\\n";
        json << "      \\"centroid\\": {\\"x\\": " << centroid.x << ", \\"y\\": " << centroid.y << "}\\n";
        json << "    }${index < TEST_CASES.leaf_shapes.length - 1 ? ',' : ''}\\n";
    }`).join('')}
    
    json << "  ],\\n";
    json << "  \\"triarc_shapes\\": [\\n";
    
    // Test TriArc shapes
    ${TEST_CASES.triarc_shapes.map((test, index) => `
    {
        std::vector<Point2D> vertices = ${JSON.stringify(test.vertices).replace(/{"x":([^,]+),"y":([^}]+)}/g, '{$1, $2}')};
        std::vector<double> curvatures = ${JSON.stringify(test.curvatures).replace(/\[|\]/g, '{').replace(/\{/, '{').replace(/\}/, '}')};
        TriArc triarc(vertices, curvatures);
        auto result_vertices = triarc.getVertices();
        auto bounds = triarc.getBounds();
        auto centroid = triarc.getCentroid();
        
        json << "    {\\n";
        json << "      \\"name\\": \\"${test.name}\\",\\n";
        json << "      \\"input_vertices\\": [";
        for (size_t i = 0; i < vertices.size(); i++) {
            json << "{\\"x\\": " << vertices[i].x << ", \\"y\\": " << vertices[i].y << "}";
            if (i < vertices.size() - 1) json << ", ";
        }
        json << "],\\n";
        json << "      \\"curvatures\\": [";
        for (size_t i = 0; i < curvatures.size(); i++) {
            json << curvatures[i];
            if (i < curvatures.size() - 1) json << ", ";
        }
        json << "],\\n";
        json << "      \\"vertex_count\\": " << result_vertices.size() << ",\\n";
        if (!result_vertices.empty()) {
            json << "      \\"first_vertex\\": {\\"x\\": " << result_vertices[0].x << ", \\"y\\": " << result_vertices[0].y << "},\\n";
            json << "      \\"last_vertex\\": {\\"x\\": " << result_vertices.back().x << ", \\"y\\": " << result_vertices.back().y << "},\\n";
        } else {
            json << "      \\"first_vertex\\": null,\\n";
            json << "      \\"last_vertex\\": null,\\n";
        }
        json << "      \\"bounds\\": {\\"min\\": {\\"x\\": " << bounds.first.x << ", \\"y\\": " << bounds.first.y 
             << "}, \\"max\\": {\\"x\\": " << bounds.second.x << ", \\"y\\": " << bounds.second.y << "}},\\n";
        json << "      \\"centroid\\": {\\"x\\": " << centroid.x << ", \\"y\\": " << centroid.y << "}\\n";
        json << "    }${index < TEST_CASES.triarc_shapes.length - 1 ? ',' : ''}\\n";
    }`).join('')}
    
    json << "  ]\\n";
    json << "}\\n";
    
    std::cout << json.str();
    return 0;
}
`;

    return testCode;
}

function compareResults(tsResults, cppResults) {
    console.log('🔍 Comparing TypeScript vs C++ results...\n');
    
    let allPassed = true;
    
    function compareValues(name, tsVal, cppVal, tolerance = EPSILON) {
        const diff = Math.abs(tsVal - cppVal);
        const passed = diff <= tolerance;
        if (!passed) {
            console.log(`❌ ${name}: TS=${tsVal}, C++=${cppVal}, diff=${diff}`);
            allPassed = false;
        } else {
            console.log(`✅ ${name}: TS=${tsVal}, C++=${cppVal}, diff=${diff}`);
        }
        return passed;
    }
    
    function comparePoints(name, tsPoint, cppPoint) {
        if (!tsPoint || !cppPoint) {
            const passed = tsPoint === cppPoint;
            if (!passed) {
                console.log(`❌ ${name}: TS=${tsPoint}, C++=${cppPoint}`);
                allPassed = false;
            }
            return passed;
        }
        
        const xPassed = compareValues(`${name}.x`, tsPoint.x, cppPoint.x);
        const yPassed = compareValues(`${name}.y`, tsPoint.y, cppPoint.y);
        return xPassed && yPassed;
    }
    
    // Compare Leaf shapes
    console.log('📐 Leaf Shapes:');
    for (let i = 0; i < tsResults.leaf_shapes.length; i++) {
        const ts = tsResults.leaf_shapes[i];
        const cpp = cppResults.leaf_shapes[i];
        
        console.log(`\\n  ${ts.name}:`);
        compareValues('    vertex_count', ts.vertex_count, cpp.vertex_count, 0);
        comparePoints('    first_vertex', ts.first_vertex, cpp.first_vertex);
        comparePoints('    last_vertex', ts.last_vertex, cpp.last_vertex);
        comparePoints('    centroid', ts.centroid, cpp.centroid);
        comparePoints('    bounds.min', ts.bounds.min, cpp.bounds.min);
        comparePoints('    bounds.max', ts.bounds.max, cpp.bounds.max);
    }
    
    // Compare TriArc shapes
    console.log('\\n🔺 TriArc Shapes:');
    for (let i = 0; i < tsResults.triarc_shapes.length; i++) {
        const ts = tsResults.triarc_shapes[i];
        const cpp = cppResults.triarc_shapes[i];
        
        console.log(`\\n  ${ts.name}:`);
        compareValues('    vertex_count', ts.vertex_count, cpp.vertex_count, 0);
        comparePoints('    first_vertex', ts.first_vertex, cpp.first_vertex);
        comparePoints('    last_vertex', ts.last_vertex, cpp.last_vertex);
        comparePoints('    centroid', ts.centroid, cpp.centroid);
        comparePoints('    bounds.min', ts.bounds.min, cpp.bounds.min);
        comparePoints('    bounds.max', ts.bounds.max, cpp.bounds.max);
    }
    
    return allPassed;
}

function main() {
    console.log('🔄 Cross-validation: TypeScript vs C++ geometry algorithms\\n');
    
    try {
        // Generate test files
        const tsTestPath = path.join(__dirname, '../design_program/cross_validation_test.mjs');
        const cppTestPath = path.join(__dirname, '../fusion_plugin_cpp/cross_validation_test.cpp');
        
        console.log('📝 Generating test files...');
        fs.writeFileSync(tsTestPath, generateTypeScriptTest());
        fs.writeFileSync(cppTestPath, generateCppTest());
        console.log('✅ Test files generated');
        
        // Run TypeScript test
        console.log('\\n🟨 Running TypeScript test...');
        const tsOutput = execSync(`cd ${path.dirname(tsTestPath)} && node cross_validation_test.mjs`, {encoding: 'utf8'});
        const tsResults = JSON.parse(tsOutput);
        console.log('✅ TypeScript test completed');
        
        // Compile and run C++ test
        console.log('\\n🟦 Compiling and running C++ test...');
        const cppDir = path.dirname(cppTestPath);
        execSync(`cd ${cppDir} && g++ -std=c++17 -I. cross_validation_test.cpp src/geometry/Leaf.cpp src/geometry/TriArc.cpp -o cross_validation_test`, {encoding: 'utf8'});
        const cppOutput = execSync(`cd ${cppDir} && ./cross_validation_test`, {encoding: 'utf8'});
        const cppResults = JSON.parse(cppOutput);
        console.log('✅ C++ test completed');
        
        // Compare results
        console.log('\\n📊 Cross-validation Results:');
        console.log('=' .repeat(50));
        const allPassed = compareResults(tsResults, cppResults);
        
        console.log('\\n' + '='.repeat(50));
        if (allPassed) {
            console.log('🎉 All cross-validation tests PASSED!');
            console.log('✅ TypeScript and C++ implementations are consistent');
        } else {
            console.log('❌ Some cross-validation tests FAILED!');
            console.log('⚠️  Algorithm implementations need alignment');
            process.exit(1);
        }
        
        // Cleanup
        fs.unlinkSync(tsTestPath);
        fs.unlinkSync(cppTestPath);
        fs.unlinkSync(path.join(cppDir, 'cross_validation_test'));
        console.log('🧹 Cleaned up temporary files');
        
    } catch (error) {
        console.error('❌ Cross-validation failed:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { TEST_CASES, compareResults };