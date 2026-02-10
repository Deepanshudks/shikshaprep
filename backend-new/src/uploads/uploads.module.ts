import { Module } from '@nestjs/common';
import { UploadController } from './uploads.controller';
import { UploadService } from './uploads.service';
import { TestModule } from 'src/tests/test.module';
import {
  MockTest,
  MockTestSchema,
  Question,
  QuestionSchema,
  Test,
  TestSchema,
} from 'src/tests/schemas/tests.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from 'src/users/users.module';
import { PdfProcessor } from './utils/pdf-processor';

@Module({
  controllers: [UploadController],
  providers: [UploadService, PdfProcessor],

  imports: [
    MongooseModule.forFeature([
      { name: Test.name, schema: TestSchema },
      { name: MockTest.name, schema: MockTestSchema },
      { name: Question.name, schema: QuestionSchema },
    ]),
    TestModule,
    UsersModule
  ],
})
export class UploadsModule {}
