const express = require('express');
const axios = require('axios');
const multer = require('multer');
const fs = require('fs');

const pdfParse = require('pdf-parse'); 
const mammoth = require('mammoth'); 

const router = express.Router();
const upload = multer({ dest: 'uploads/' }); 


const N8N_WEBHOOK_URL = 'https://n8n.srv915514.hstgr.cloud/webhook-test/resume-score';

async function extractText(filePath, mimeType) {
    const dataBuffer = fs.readFileSync(filePath);

    if (mimeType === 'application/pdf') {
        // 👇 ২. আগে এখানে 'pdf' ছিল, এখন 'pdfParse' করে দিলাম
        const data = await pdfParse(dataBuffer);
        return data.text;
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const { value } = await mammoth.extractRawText({ path: filePath });
        return value;
    }
    throw new Error("Unsupported file type");
}

router.post('/score', upload.single('resumeFile'), async (req, res) => {
    const jobDescription = req.body.jobDescription;
    const filePath = req.file ? req.file.path : null;
    const mimeType = req.file ? req.file.mimetype : null;

    if (!filePath || !jobDescription) {
        return res.status(400).json({ error: 'Resume file and Job Description are required.' });
    }

    try {
        const resumeText = await extractText(filePath, mimeType);
        
        const response = await axios.post(N8N_WEBHOOK_URL, {
            job_description: jobDescription,
            resume_text: resumeText 
        });

        fs.unlinkSync(filePath); 
        res.status(200).json(response.data);

    } catch (error) {
        if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
        console.error('Backend Error:', error.message);
        res.status(500).json({ error: 'Failed to process resume. Ensure n8n is active.' });
    }
});

module.exports = router;