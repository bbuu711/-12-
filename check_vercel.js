async function checkLiveCode() {
  try {
    const response = await fetch('https://mystery-village-npc-test.vercel.app/script.js?v=' + Date.now());
    const code = await response.text();
    
    // Check if the duplicate submit button click handler was removed
    const hasDuplicate = code.includes('btnSubmit.addEventListener(\'click\', () => {');
    // Check if age_desc was replaced by age
    const hasAgeDesc = code.includes('age_desc:');
    const hasAge = code.includes('age: betaAge');

    console.log("Vercel Live Code Check:");
    console.log("- Has duplicate submit listener:", hasDuplicate);
    console.log("- Has age_desc column reference:", hasAgeDesc);
    console.log("- Has age column reference:", hasAge);

    // Print the last 150 characters around the submit handler
    const submitIdx = code.indexOf('btnSubmit.addEventListener(\'click\', async () => {');
    if (submitIdx !== -1) {
      console.log("\nLive submit handler section:");
      console.log(code.substring(submitIdx, submitIdx + 600));
    }
  } catch (error) {
    console.error("Error checking live code:", error);
  }
}

checkLiveCode();
