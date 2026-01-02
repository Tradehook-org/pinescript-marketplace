import { createConnection } from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Screenshot file to algorithm slug mapping
const screenshotMapping = {
  'APSAlgo.png': 'apsalgo',
  'VWapperAlgo.png': 'vwapperalgo',
  'ATTraderAlgo.png': 'attraderalgo',
  'EngulfingAlgo.png': 'engulfingalgo',
  'DivAlgo.png': 'divalgo',
  'BOSFibAlgo.png': 'bosfibalgo',
  'FractalBreakout.png': 'fractalbreakoutalgo',
  'IBOBAlgo.png': 'ibobalgo',
  'MegaBarAlgo.png': 'megabaralgo',
  'NRBOAlgo.png': 'nrboalgo',
  'ThrusterBreakAlgo.png': 'thrustbreakoutalgo',
  'RSGAlgo.png': 'rsgalgo',
  'SpringBoardAlgoRen.png': 'springboardalgo',
  'VBandsAlgo.png': 'vbandsalgo',
  'TrendStepScalper.png': 'tsscalperalgo',
  'VMAlgo.png': 'vmalgo',
  'TrendStepperAlgo.png': 'trendstepper',
  'AutoFibAlgo.png': 'autofibalgo',
  'PinbarAlgo.png': 'pinbaralgo',
  'HFTAlgo.png': 'hftalgo',
  'CWAPAlgo.png': 'cwapalgo',
  'MatrixScalperAlgo.png': 'matrixscalperalgo',
  'HybridAlgo.png': 'hybridalgo',
  'VolDivergenceAlgo.png': 'voldivalgo',
  'VABOAlgo.png': 'vaboalgo',
  'UnizoneAlgo.png': 'unizonesalgo',
  'VP_ScalpAlgo.png': 'vpscalperalgo',
  'CloseFlipAlgo.png': 'closeflipalgo'
};

const FORGE_API_URL = process.env.BUILT_IN_FORGE_API_URL;
const FORGE_API_KEY = process.env.BUILT_IN_FORGE_API_KEY;

function ensureTrailingSlash(value) {
  return value.endsWith('/') ? value : `${value}/`;
}

async function uploadToS3(filePath, fileName) {
  const fileBuffer = fs.readFileSync(filePath);
  
  // Build upload URL with path parameter
  const baseUrl = ensureTrailingSlash(FORGE_API_URL);
  const uploadUrl = new URL('v1/storage/upload', baseUrl);
  uploadUrl.searchParams.set('path', `algorithm-screenshots/${fileName}`);
  
  // Create FormData with the file
  const blob = new Blob([fileBuffer], { type: 'image/png' });
  const formData = new FormData();
  formData.append('file', blob, fileName);
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${FORGE_API_KEY}`
    },
    body: formData
  });
  
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to upload ${fileName}: ${response.status} ${errorText}`);
  }
  
  const result = await response.json();
  return result.url;
}

async function main() {
  const connection = await createConnection(process.env.DATABASE_URL);
  
  const uploadDir = '/home/ubuntu/upload';
  const files = fs.readdirSync(uploadDir).filter(f => f.endsWith('.png') && screenshotMapping[f]);
  
  console.log(`Found ${files.length} screenshot files to process`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const file of files) {
    const slug = screenshotMapping[file];
    
    try {
      const filePath = path.join(uploadDir, file);
      console.log(`Uploading ${file} for ${slug}...`);
      
      const imageUrl = await uploadToS3(filePath, file);
      console.log(`  Uploaded to: ${imageUrl}`);
      
      // Update database with image URL
      const [result] = await connection.execute(
        'UPDATE products SET imageUrl = ? WHERE slug = ?',
        [imageUrl, slug]
      );
      
      if (result.affectedRows > 0) {
        console.log(`  Updated database for ${slug}`);
        successCount++;
      } else {
        console.log(`  Warning: No product found with slug ${slug}`);
        errorCount++;
      }
    } catch (error) {
      console.error(`  Error processing ${file}:`, error.message);
      errorCount++;
    }
  }
  
  console.log(`\nCompleted: ${successCount} successful, ${errorCount} errors`);
  
  await connection.end();
}

main().catch(console.error);
