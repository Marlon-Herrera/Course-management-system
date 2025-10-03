import 'dotenv/config';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseModule } from './course/course.module';
import { DiversityCacheService } from './shared/diversity-cache.service';
import { Course } from './course/entities/course.entity';
import { Student } from './course/entities/student.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: +(process.env.DB_PORT || 5432),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [Course, Student],
      synchronize: true, // para la prueba; en prod usar migraciones
    }),
    CourseModule,
  ],
  providers: [DiversityCacheService],
})
export class AppModule {}
