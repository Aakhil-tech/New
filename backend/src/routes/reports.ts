import { Router, Request, Response } from 'express';
import { generateParentReport } from '../services/generateParentReport';

const router = Router();

/**
 * Generate parent report based on child's performance data
 * 
 * POST /api/reports/generate
 * Body: {
 *   missedAudioCues: number,
 *   totalAudioTasks: number,
 *   audioAccuracy: number,
 *   visualTaskTimes: number[],
 *   avgVisualTaskTime: number,
 *   visualAccuracy: number,
 *   languageGameSuccessRate: number,
 *   languageGameScore: number,
 *   totalSessions: number,
 *   overallAccuracy: number,
 *   patterns: Array<{description: string, severity: string}>,
 *   responseTimeVariability: number,
 *   aiProvider?: 'openai' | 'gemini'
 * }
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const performanceData = req.body;

    // Validate required fields
    if (!performanceData) {
      return res.status(400).json({ error: 'Performance data is required' });
    }

    const options = {
      aiProvider: performanceData.aiProvider || process.env.AI_PROVIDER || 'openai',
    };

    // Generate report using AI
    const report = await generateParentReport(performanceData, options);

    res.json({
      success: true,
      report,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error generating parent report:', error);
    res.status(500).json({
      error: 'Failed to generate parent report',
      message: error.message || 'Unknown error',
    });
  }
});

export default router;