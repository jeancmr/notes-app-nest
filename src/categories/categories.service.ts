import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Repository } from 'typeorm';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly _categoryRepository: Repository<Category>,
    private readonly usersService: UsersService,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const userFound = await this.usersService.findOne(createCategoryDto.userId);

    const newCategory = this._categoryRepository.create({
      ...createCategoryDto,
      userId: userFound,
    });

    await this._categoryRepository.save(newCategory);

    return { message: 'Category saved succesfully' };
  }

  async findAllByUser(userId: number) {
    await this.usersService.findOne(userId);

    return await this._categoryRepository.find({
      where: { userId: { id: userId } },
    });
  }

  async findOne(id: number) {
    const categoryFound = await this._categoryRepository.findOneBy({ id });

    if (!categoryFound) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    return categoryFound;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const categoryFound = await this.findOne(id);

    await this._categoryRepository.update(
      { id: categoryFound.id },
      {
        ...updateCategoryDto,
        userId: categoryFound.userId,
      },
    );

    return { message: `Category with id ${id} updated` };
  }

  async remove(id: number) {
    const category = await this._categoryRepository.findOne({
      where: { id },
      relations: {
        notes: true,
      },
    });

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    if (category.notes.length > 0) {
      throw new NotFoundException(
        `Category is associated with notes, delete the notes first to be able to delete the category`,
      );
    }

    await this._categoryRepository.delete(id);

    return { message: `Category with id ${id} deleted` };
  }
}
