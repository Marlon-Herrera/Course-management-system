import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { Student } from './entities/student.entity';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';
import { DiversityCacheService } from '../shared/diversity-cache.service'; // <-- importa

@Module({
  imports: [TypeOrmModule.forFeature([Course, Student])],
  providers: [CourseService, DiversityCacheService], // <-- agrégalo aquí
  controllers: [CourseController],
})
export class CourseModule {}
