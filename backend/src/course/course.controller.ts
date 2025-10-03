import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dtos/create-course.dto';
import { UpdateCourseDto } from './dtos/update-course.dto';
import { CreateStudentDto } from './dtos/create-student.dto';

@Controller('course')
export class CourseController {
  constructor(private readonly service: CourseService) {}

  @Post()
  create(@Body() dto: CreateCourseDto) {
    return this.service.createCourse(dto);
  }

  @Get()
  get() {
    return this.service.getCourse();
  }

  @Patch()
  update(@Body() dto: UpdateCourseDto) {
    return this.service.updateCourse(dto);
  }

  @Delete()
  delete() {
    return this.service.deleteCourse();
  }

  @Post('students')
  addStudent(@Body() dto: CreateStudentDto) {
    return this.service.addStudent(dto);
  }

  @Get('students')
  listStudents() {
    return this.service.listStudents();
  }

  @Delete('students/:id')
  remove(@Param('id') id: string) {
    return this.service.removeStudent(id);
  }
}
