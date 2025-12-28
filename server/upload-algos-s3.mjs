import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

// Map algorithm names to their file paths
const algoFiles = {
  'APSAlgo': '/home/ubuntu/upload/MTMGBS_APSAlgo.pine',
  'ATTraderAlgo': '/home/ubuntu/upload/MTMGBS_ATTraderAlgo.pine',
  'AutoFibAlgo': '/home/ubuntu/upload/MTMGBS_AutoFibAlgo.pine',
  'BOSFibAlgo': '/home/ubuntu/upload/MTMGBS_BOSFibAlgo.pine',
  'CloseFlipAlgo': '/home/ubuntu/upload/MTMGBS_CloseFlipAlgo.pine',
  'CWAPAlgo': '/home/ubuntu/upload/MTMGBS_CWAPAlgo.pine',
  'DivAlgo': '/home/ubuntu/upload/MTMGBS_DivAlgo.pine',
  'EngulfingAlgo': '/home/ubuntu/upload/MTMGBS_EngulfingAlgo.pine',
  'FractalBreakoutAlgo': '/home/ubuntu/upload/MTMGBS_FractalBreakoutAlgo.pine',
  'HFTAlgo': '/home/ubuntu/upload/MTMGBS_HFTAlgo.pine',
  'HybridAlgo': '/home/ubuntu/upload/MTMGBS_HybridAlgo.pine',
  'IBOBAlgo': '/home/ubuntu/upload/MTMGBS_IBOBAlgo.pine',
  'MatrixScalperAlgo': '/home/ubuntu/upload/MTMGBS_MatrixScalperAlgo.pine',
  'MegaBarAlgo': '/home/ubuntu/upload/MTMGBS_MegaBarAlgo.pine',
  'NRBOAlgo': '/home/ubuntu/upload/MTMGBS_NRBOAlgo.pine',
  'PinBarAlgo': '/home/ubuntu/upload/MTMGBS_PinBarAlgo.pine',
  'RSGAlgo': '/home/ubuntu/upload/MTMGBS_RSGAlgo.pine',
  'SpringboardAlgo': '/home/ubuntu/upload/MTMGBS_SpringboardAlgo.pine',
  'ThrustBreakoutAlgo': '/home/ubuntu/upload/MTMGBS_ThrustBreakoutAlgo.pine',
  'TrendStepper': '/home/ubuntu/upload/MTMGBS_TrendStepper.pine',
  'TSScalperAlgo': '/home/ubuntu/upload/MTMGBS_TSScalperAlgo.pine',
  'UnizonesAlgo': '/home/ubuntu/upload/MTMGBS_UnizonesAlgo.pine',
  'VABOAlgo': '/home/ubuntu/upload/MTMGBS_VABOAlgo.pine',
  'VBandsAlgo': '/home/ubuntu/upload/MTMGBS_VBandsAlgo.pine',
  'VMAlgo': '/home/ubuntu/upload/MTMGBS_VMAlgo.pine',
  'VolDivAlgo': '/home/ubuntu/upload/MTMGBS_VolDivAlgo.pine',
  'VP_ScalperAlgo': '/home/ubuntu/upload/MTMGBS_VP_ScalperAlgo.pine',
  'VWapperAlgo': '/home/ubuntu/upload/MTMGBS_VWapperAlgo.pine'
};

// S3 upload function using the storage API directly
async function uploadToS3(filePath, s3Key) {
  const baseUrl = process.env.BUILT_IN_FORGE_API_URL?.replace(/\/+$/, '');
  const apiKey = process.env.BUILT_IN_FORGE_API_KEY;
  
  if (!baseUrl || !apiKey) {
    throw new Error('Storage credentials not configured');
  }
  
  const fileBuffer = fs.readFileSync(filePath);
  const fileName = path.basename(filePath);
  
  // Build upload URL
  const uploadUrl = new URL('v1/storage/upload', baseUrl + '/');
  uploadUrl.searchParams.set('path', s3Key);
  
  // Create form data
  const blob = new Blob([fileBuffer], { type: 'text/plain' });
  const formData = new FormData();
  formData.append('file', blob, fileName);
  
  // Upload
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}` },
    body: formData
  });
  
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(`Upload failed: ${response.status} - ${message}`);
  }
  
  const result = await response.json();
  return { key: s3Key, url: result.url };
}

async function uploadAllFiles() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('Starting Pine Script file upload to S3...\n');
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const [algoName, filePath] of Object.entries(algoFiles)) {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        console.log(`❌ File not found: ${filePath}`);
        errorCount++;
        continue;
      }
      
      // Get the slug from database
      const [rows] = await conn.execute(
        'SELECT slug FROM products WHERE name = ?',
        [algoName]
      );
      
      if (rows.length === 0) {
        console.log(`❌ ${algoName}: Not found in database`);
        errorCount++;
        continue;
      }
      
      const slug = rows[0].slug;
      const timestamp = Date.now();
      const fileName = path.basename(filePath);
      const s3Key = `products/${slug}/${timestamp}-${fileName}`;
      
      // Upload to S3
      const result = await uploadToS3(filePath, s3Key);
      
      // Update database with new file key
      await conn.execute(
        'UPDATE products SET fileKey = ?, fileName = ?, updatedAt = NOW() WHERE name = ?',
        [s3Key, fileName, algoName]
      );
      
      console.log(`✅ ${algoName}: Uploaded to S3`);
      console.log(`   Key: ${s3Key}`);
      successCount++;
    } catch (error) {
      console.log(`❌ ${algoName}: ${error.message}`);
      errorCount++;
    }
  }
  
  console.log(`\n========================================`);
  console.log(`Upload complete: ${successCount} success, ${errorCount} errors`);
  console.log(`========================================`);
  
  await conn.end();
}

uploadAllFiles();
