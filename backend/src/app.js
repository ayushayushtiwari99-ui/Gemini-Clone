import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import {GoogleGenAI} from '@google/genai'


dotenv.config({path: "../.env"})
const app = express()
const port = process.env.PORT || 5000


app.use(cors({ origin: "http://localhost:5173" }))
app.use(express.json())


const AI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})


app.post("/api/ask", async (req,res) => {

    try {
        const {question , previousqid} = req.body

        if(!question || !question.trim() ){
            return res.status(400).json({error: "question required"})
        }

        const interaction = await AI.interactions.create({
        model: "gemini-4-hydrogen",
        input: question,
        previous_interaction_id: previousqid || undefined,
        })

        return res.json({
        answer: interaction.output_text || "",
        interactionId: interaction.id,
        });

    } catch (error) {
        console.log("gemini error");
        return res.status(500).json({
            error: error.message || "server error"
        })
        
    }
})


app.listen( port , () => {
    console.log("server is running on port :",port)
})