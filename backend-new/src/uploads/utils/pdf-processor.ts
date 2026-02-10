import * as fs from 'fs';
import { Types } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { MockTest } from 'src/tests/schemas/tests.schema';

// v1.1.1 works with require
const pdfParse = require('pdf-parse');

export class PdfProcessor {
  constructor(
    @Inject(getModelToken(MockTest.name))
    private readonly mockTestModel: Model<MockTest>,
  ) {}

  async processPDF(testId: Types.ObjectId, filePath: string): Promise<void> {
    console.log(`📄 Starting PDF processing for test ${testId}`);

    try {
      if (!fs.existsSync(filePath)) {
        throw new Error('PDF file not found');
      }

      const buffer = fs.readFileSync(filePath);

      // ✅ WORKS 100%
      const pdfData = await pdfParse(buffer);
      const text: string = pdfData.text;

      if (!text || !text.trim()) {
        throw new Error('No text found in PDF');
      }

      const questions = this.generateQuestionsFromText(text);

      await this.mockTestModel.findByIdAndUpdate(testId, {
        status: 'completed',
        questions,
        processingError: null,
      });

      console.log(`✅ PDF processing completed for test ${testId}`);
    } catch (error: any) {
      console.error(`❌ PDF processing failed for test ${testId}`, error);

      await this.mockTestModel.findByIdAndUpdate(testId, {
        status: 'failed',
        processingError: error.message || 'PDF processing failed',
      });
    }
  }

  private generateQuestionsFromText(text: string) {
    const sentences = text
      .split('.')
      .map((s) => s.trim())
      .filter((s) => s.length > 20)
      .slice(0, 10);

    return sentences.map((sentence, index) => ({
      question: `Question ${index + 1}: ${sentence}?`,
      options: [],
      correctAnswer: '',
      type: 'short-answer',
      explanation: '',
    }));
  }
}
