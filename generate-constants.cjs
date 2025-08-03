#!/usr/bin/env node

/**
 * Generate TypeScript and C++ constants from shared JSON configuration
 */

const fs = require('fs');
const path = require('path');

const CONSTANTS_FILE = path.join(__dirname, 'constants.json');
const TS_OUTPUT = path.join(__dirname, '../design_program/src/core/SharedConstants.ts');
const CPP_OUTPUT = path.join(__dirname, '../fusion_plugin_cpp/include/core/SharedConstants.h');

function generateTypeScript(constants) {
    let output = `/**
 * Shared constants for CNC Chip Carving
 * Auto-generated from interface/constants.json - DO NOT EDIT MANUALLY
 */

`;

    function generateSection(obj, prefix = '') {
        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                if (value.description) {
                    output += `// ${value.description}\n`;
                }
                if (typeof value.defaultRadiusFactor === 'number' || 
                    typeof value.defaultBulge === 'number' || 
                    typeof value.tolerance === 'number' ||
                    typeof value.defaultThreshold === 'number' ||
                    typeof value.defaultStrokeWidth === 'number' ||
                    typeof value.displayPrecision === 'number') {
                    // This is a leaf object with numeric values
                    output += `export const ${prefix}${key.toUpperCase()} = {\n`;
                    for (const [subKey, subValue] of Object.entries(value)) {
                        if (typeof subValue === 'number') {
                            output += `  ${subKey.toUpperCase()}: ${subValue},\n`;
                        }
                    }
                    output += `} as const;\n\n`;
                } else {
                    // Nested object - recurse
                    generateSection(value, `${prefix}${key.toUpperCase()}_`);
                }
            }
        }
    }

    generateSection(constants);
    
    return output;
}

function generateCpp(constants) {
    let output = `/**
 * Shared constants for CNC Chip Carving
 * Auto-generated from interface/constants.json - DO NOT EDIT MANUALLY
 */

#pragma once

namespace ChipCarving {
namespace Constants {

`;

    function generateSection(obj, prefix = '') {
        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                if (value.description) {
                    output += `// ${value.description}\n`;
                }
                if (typeof value.defaultRadiusFactor === 'number' || 
                    typeof value.defaultBulge === 'number' || 
                    typeof value.tolerance === 'number' ||
                    typeof value.defaultThreshold === 'number' ||
                    typeof value.defaultStrokeWidth === 'number' ||
                    typeof value.displayPrecision === 'number') {
                    // This is a section with numeric values
                    output += `namespace ${key.charAt(0).toUpperCase() + key.slice(1)} {\n`;
                    for (const [subKey, subValue] of Object.entries(value)) {
                        if (typeof subValue === 'number') {
                            const constName = subKey.replace(/([A-Z])/g, '_$1').toUpperCase();
                            const type = Number.isInteger(subValue) ? 'int' : 'double';
                            output += `    constexpr ${type} ${constName} = ${subValue};\n`;
                        }
                    }
                    output += `}\n\n`;
                } else {
                    // Nested object - recurse
                    generateSection(value, `${prefix}${key.toUpperCase()}_`);
                }
            }
        }
    }

    generateSection(constants);
    
    output += `} // namespace Constants
} // namespace ChipCarving
`;
    
    return output;
}

function main() {
    console.log('🔧 Generating shared constants from interface/constants.json...');
    
    try {
        // Read constants
        const constantsJson = fs.readFileSync(CONSTANTS_FILE, 'utf8');
        const constants = JSON.parse(constantsJson);
        
        // Generate TypeScript
        const tsContent = generateTypeScript(constants);
        fs.mkdirSync(path.dirname(TS_OUTPUT), { recursive: true });
        fs.writeFileSync(TS_OUTPUT, tsContent);
        console.log('✅ Generated TypeScript constants:', TS_OUTPUT);
        
        // Generate C++
        const cppContent = generateCpp(constants);
        fs.mkdirSync(path.dirname(CPP_OUTPUT), { recursive: true });
        fs.writeFileSync(CPP_OUTPUT, cppContent);
        console.log('✅ Generated C++ constants:', CPP_OUTPUT);
        
        console.log('🎯 Shared constants generation complete!');
        
    } catch (error) {
        console.error('❌ Error generating constants:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { generateTypeScript, generateCpp };