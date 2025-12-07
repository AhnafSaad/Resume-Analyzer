import React, { useState } from "react";
import axios from "axios";

// --- Dark Theme Styles ---
const darkTheme = {
  background: '#121212',
  cardBackground: '#1E1E1E',
  textColor: '#E0E0E0',
  accentColor: '#BB86FC',
  successColor: '#03DAC6',
  errorColor: '#CF6679',
  inputBorder: '1px solid #333',
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '4px',
  border: darkTheme.inputBorder,
  backgroundColor: darkTheme.cardBackground,
  color: darkTheme.textColor,
  fontSize: '16px',
  boxSizing: 'border-box',
};

const buttonStyle = {
  padding: '12px 20px',
  backgroundColor: darkTheme.accentColor,
  color: darkTheme.background,
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: 'bold',
  marginTop: '10px',
  transition: 'transform 0.1s ease',
};

const ResumeScoringApp = () => {
    const [resumeFile, setResumeFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [scoreData, setScoreData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setScoreData(null);

        if (!resumeFile || !jobDescription) {
            setError('Please upload a resume and provide a job description.');
            return;
        }

        const formData = new FormData();
        formData.append('resumeFile', resumeFile); 
        formData.append('jobDescription', jobDescription);

        setLoading(true);

        try {
            // Backend API Call (Port 5000)
            const response = await axios.post('http://localhost:5000/api/score', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setScoreData(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Server error. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return darkTheme.successColor;
        if (score >= 50) return darkTheme.accentColor;
        return darkTheme.errorColor;
    };

    return (
        <div style={{ backgroundColor: darkTheme.background, minHeight: '100vh', padding: '40px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto', color: darkTheme.textColor }}>
                <h1 style={{ color: darkTheme.accentColor, textAlign: 'center' }}>🔥 Resume Match Scorer</h1>
                
                <form onSubmit={handleSubmit} style={{ 
                    backgroundColor: darkTheme.cardBackground, padding: '30px', borderRadius: '10px',
                    display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
                }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>Upload Resume (PDF/DOCX):</label>
                        <input type="file" accept=".pdf,.docx" onChange={(e) => setResumeFile(e.target.files[0])} style={inputStyle} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>Job Description:</label>
                        <textarea rows="6" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} style={inputStyle} placeholder="Paste JD here..." required />
                    </div>
                    <button type="submit" disabled={loading} style={{ ...buttonStyle, opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'ANALYZING...' : 'GET SCORE'}
                    </button>
                </form>

                {error && <div style={{ color: darkTheme.errorColor, marginTop: '20px', textAlign: 'center', border: `1px solid ${darkTheme.errorColor}`, padding: '10px' }}>{error}</div>}
                
                {scoreData && (
                    <div style={{ marginTop: '40px', padding: '30px', backgroundColor: darkTheme.cardBackground, borderRadius: '10px', borderLeft: `5px solid ${getScoreColor(scoreData.score)}` }}>
                        <h2 style={{ color: getScoreColor(scoreData.score), marginTop: 0 }}>Score: {scoreData.score}%</h2>
                        <p><strong>Summary:</strong> {scoreData.feedback_summary}</p>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                            <div>
                                <h4 style={{ color: darkTheme.successColor }}>✅ Matched Skills</h4>
                                <ul>{scoreData.matched_skills?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                            </div>
                            <div>
                                <h4 style={{ color: darkTheme.errorColor }}>❌ Missing Keywords</h4>
                                <ul>{scoreData.missing_keywords?.map((k, i) => <li key={i}>{k}</li>)}</ul>
                            </div>
                        </div>

                        <h4 style={{ color: darkTheme.accentColor }}>💡 Tips</h4>
                        <ul>{scoreData.improvement_tips?.map((t, i) => <li key={i}>{t}</li>)}</ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumeScoringApp;