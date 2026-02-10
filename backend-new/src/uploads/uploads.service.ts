import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MockTest, MockTestDocument } from 'src/tests/schemas/tests.schema';
import { PdfProcessor } from './utils/pdf-processor';

@Injectable()
export class UploadService {
  constructor(
    @InjectModel(MockTest.name)
    private readonly mockTestModel: Model<MockTestDocument>,
    private readonly pdfProcessor: PdfProcessor, // ✅ injected
  ) {}

  async handlePdfUpload({
    userId,
    originalFileName,
    filePath,
  }: {
    userId: Types.ObjectId;
    originalFileName: string;
    filePath: string;
  }) {
    try {
      const newMockTest = await this.mockTestModel.create({
        userId,
        name: `Test from ${originalFileName}`,
        originalFileName,
        filePath,
        status: 'processing',
        questions: [],
      });

      // 🔥 Background processing (NO await, but correct call)
      this.pdfProcessor
        .processPDF(newMockTest._id, filePath)
        .then(() =>
          console.log(
            `Background PDF processing started for test ${newMockTest._id}`,
          ),
        )
        .catch((err) =>
          console.error(
            `Error processing PDF for test ${newMockTest._id}:`,
            err,
          ),
        );

      return {
        message: 'PDF uploaded and processing started.',
        testId: newMockTest._id,
        fileName: originalFileName,
        name: newMockTest.name,
        originalFileName: newMockTest.originalFileName,
        status: newMockTest.status,
        createdAt: newMockTest.createdAt,
      };
    } catch (error) {
      console.error('Error uploading PDF:', error);
      throw new InternalServerErrorException(
        'Failed to upload PDF and start processing',
      );
    }
  }
}
