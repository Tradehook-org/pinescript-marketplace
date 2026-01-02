import mysql from 'mysql2/promise';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// Parse the descriptions file
function parseDescriptions(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const descriptions = {};
  
  // Split by algorithm sections (marked by ████ blocks)
  const sections = content.split(/████+/);
  
  for (const section of sections) {
    // Find algorithm name patterns like "1. VMALGO" or "2. ENGULFINGALGO"
    const nameMatch = section.match(/\d+\.\s+([A-Z_]+(?:ALGO)?)\s*[-–]\s*([^\n]+)/i);
    if (!nameMatch) continue;
    
    const rawName = nameMatch[1].trim();
    const subtitle = nameMatch[2].trim();
    
    // Map to database names
    const nameMap = {
      'VMALGO': 'VMAlgo',
      'ENGULFINGALGO': 'EngulfingAlgo',
      'PINBARALGO': 'PinBarAlgo',
      'NRBOALGO': 'NRBOAlgo',
      'MEGABARALGO': 'MegaBarAlgo',
      'CLOSEFLIPALGO': 'CloseFlipAlgo',
      'FRACTALBREAKOUTALGO': 'FractalBreakoutAlgo',
      'IBOBALGO': 'IBOBAlgo',
      'ATTRADERALGO': 'ATTraderAlgo',
      'VBANDSALGO': 'VBandsAlgo',
      'BOSFIBALGO': 'BOSFibAlgo',
      'RSGALGO': 'RSGAlgo',
      'DIVALGO': 'DivAlgo',
      'SPRINGBOARDALGO': 'SpringboardAlgo',
      'THRUSTBREAKOUTALGO': 'ThrustBreakoutAlgo',
      'HYBRIDALGO': 'HybridAlgo',
      'MATRIXSCALPERALGO': 'MatrixScalperAlgo',
      'VP_SCALPERALGO': 'VP_ScalperAlgo',
      'TSSCALPERALGO': 'TSScalperAlgo',
      'HFTALGO': 'HFTAlgo',
      'AUTOFIBALGO': 'AutoFibAlgo',
      'APSALGO': 'APSAlgo',
      'VABOALGO': 'VABOAlgo',
      'CWAPALGO': 'CWAPAlgo',
      'UNIZONESALGO': 'UnizonesAlgo',
      'VWAPPERALGO': 'VWapperAlgo',
      'TRENDSTEPPER': 'TrendStepper',
      'VOLDIVALGO': 'VolDivAlgo'
    };
    
    const dbName = nameMap[rawName.toUpperCase()] || rawName;
    
    // Extract overview section
    const overviewMatch = section.match(/OVERVIEW[-\s]*\n([\s\S]*?)(?=\n-{10,}|\nHOW IT WORKS|\nKEY PARAMETERS)/i);
    let overview = '';
    if (overviewMatch) {
      overview = overviewMatch[1]
        .replace(/^\s*\n/gm, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }
    
    // Extract short description (first paragraph of overview)
    let shortDesc = overview.split('\n\n')[0] || subtitle;
    if (shortDesc.length > 500) {
      shortDesc = shortDesc.substring(0, 497) + '...';
    }
    
    // Extract category and markets
    const categoryMatch = section.match(/CATEGORY:\s*([^\n]+)/i);
    const marketsMatch = section.match(/MARKETS:\s*([^\n]+)/i);
    const timeframesMatch = section.match(/TIMEFRAMES:\s*([^\n]+)/i);
    
    const category = categoryMatch ? categoryMatch[1].trim() : '';
    const markets = marketsMatch ? marketsMatch[1].trim() : '';
    const timeframes = timeframesMatch ? timeframesMatch[1].trim() : '';
    
    // Build long description
    let longDesc = `## ${subtitle}\n\n`;
    longDesc += overview + '\n\n';
    if (category) longDesc += `**Category:** ${category}\n`;
    if (markets) longDesc += `**Markets:** ${markets}\n`;
    if (timeframes) longDesc += `**Timeframes:** ${timeframes}\n`;
    
    // Extract best use cases
    const useCasesMatch = section.match(/BEST USE CASES[-\s]*\n([\s\S]*?)(?=\n-{10,}|\nOPTIMIZATION|\nRISK MANAGEMENT|$)/i);
    if (useCasesMatch) {
      const useCases = useCasesMatch[1]
        .replace(/[✓✗▸•]/g, '-')
        .replace(/^\s*\n/gm, '\n')
        .trim();
      if (useCases) {
        longDesc += '\n\n### Best Use Cases\n\n' + useCases;
      }
    }
    
    descriptions[dbName] = {
      shortDesc: shortDesc,
      longDesc: longDesc.trim()
    };
  }
  
  return descriptions;
}

async function updateDescriptions() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('Parsing descriptions file...\n');
  const descriptions = parseDescriptions('/home/ubuntu/upload/MTMGBS_TradingView_Wizard_Descriptions.txt');
  
  console.log(`Found ${Object.keys(descriptions).length} algorithm descriptions\n`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const [algoName, desc] of Object.entries(descriptions)) {
    try {
      const [result] = await conn.execute(
        'UPDATE products SET description = ?, longDescription = ?, updatedAt = NOW() WHERE name = ?',
        [desc.shortDesc, desc.longDesc, algoName]
      );
      
      if (result.affectedRows > 0) {
        console.log(`✅ ${algoName}: Description updated`);
        successCount++;
      } else {
        console.log(`⚠️  ${algoName}: Not found in database`);
      }
    } catch (error) {
      console.log(`❌ ${algoName}: ${error.message}`);
      errorCount++;
    }
  }
  
  console.log(`\n========================================`);
  console.log(`Update complete: ${successCount} success, ${errorCount} errors`);
  console.log(`========================================`);
  
  await conn.end();
}

updateDescriptions();
