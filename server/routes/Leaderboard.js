const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Get leaderboard
router.get('/', async (req, res) => {
    try {
        const leaderboard = await User.find({})
            .select('fullName totalScore levelsUnlocked memoryScore speed dayStreak')
            .sort({ totalScore: -1, levelsUnlocked: -1 })
            .limit(20);

        res.json({
            success: true,
            leaderboard: leaderboard.map((user, index) => ({
                rank: index + 1,
                player: user.fullName,
                score: user.totalScore,
                levelsUnlocked: user.levelsUnlocked,
                memoryScore: user.memoryScore,
                speed: user.speed,
                dayStreak: user.dayStreak
            }))
        });

    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching leaderboard'
        });
    }
});

// Update user score
router.post('/update-score', async (req, res) => {
    try {
        const { userId, memoryScore, speed, totalScore, levelsUnlocked } = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            {
                memoryScore,
                speed,
                totalScore,
                levelsUnlocked,
                lastPlayed: new Date()
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'Score updated successfully',
            user: {
                memoryScore: user.memoryScore,
                speed: user.speed,
                totalScore: user.totalScore,
                levelsUnlocked: user.levelsUnlocked
            }
        });

    } catch (error) {
        console.error('Update score error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating score'
        });
    }
});

module.exports = router;