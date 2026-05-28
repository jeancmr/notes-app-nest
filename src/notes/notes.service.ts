import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { In, Repository } from 'typeorm';
import { UsersService } from 'src/users/users.service';
import { Category } from 'src/categories/entities/category.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly _noteRepository: Repository<Note>,

    @InjectRepository(Category)
    private readonly _categoryRepository: Repository<Category>,

    private readonly usersService: UsersService,
  ) {}

  async create(createNoteDto: CreateNoteDto) {
    const userFound = await this.usersService.findOne(createNoteDto.userId);

    let categories: Category[] = [];

    if (createNoteDto.categoryIds?.length) {
      categories = await this._categoryRepository.findBy({
        id: In(createNoteDto.categoryIds),
      });
    }

    const newNote = this._noteRepository.create({
      ...createNoteDto,
      userId: userFound,
      categories,
    });

    await this._noteRepository.save(newNote);

    return { message: 'Note saved succesfully' };
  }

  async findAllByUser(userId: number, archived: boolean = false) {
    await this.usersService.findOne(userId);

    return await this._noteRepository.find({
      where: { userId: { id: userId }, archived },
      relations: {
        categories: true,
      },
    });
  }

  async findOne(id: number) {
    const noteFound = await this._noteRepository.findOne({
      where: { id },
      relations: {
        categories: true,
      },
    });

    if (!noteFound) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }

    return noteFound;
  }

  async update(id: number, updateNoteDto: UpdateNoteDto) {
    const noteFound = await this.findOne(id);

    let categories: Category[] = noteFound.categories;

    if (updateNoteDto.categoryIds) {
      categories = await this._categoryRepository.findBy({
        id: In(updateNoteDto.categoryIds),
      });
    }

    noteFound.title = updateNoteDto.title ?? noteFound.title;
    noteFound.content = updateNoteDto.content ?? noteFound.content;
    noteFound.archived = updateNoteDto.archived ?? noteFound.archived;
    noteFound.categories = categories;

    await this._noteRepository.save(noteFound);

    return { message: `Note with id ${id} updated` };
  }

  async remove(id: number) {
    await this.findOne(id);
    await this._noteRepository.delete(id);

    return { message: `Note with id ${id} deleted` };
  }
}
