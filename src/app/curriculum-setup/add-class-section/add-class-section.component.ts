import {Component, OnDestroy, OnInit} from '@angular/core';
import {classes} from './add-class-section-data';
import {ToastrService} from 'ngx-toastr';
import {ConfirmDeleteService} from '../../shared/confirm-delete/confirm-delete.service';
import {Subscription} from 'rxjs';

@Component({
    selector: 'app-add-class-section',
    templateUrl: './add-class-section.component.html',
    styleUrls: ['./add-class-section.scss']
})
export class AddClassSectionComponent implements OnInit, OnDestroy {
    classes = classes;
    activeClass;
    subscriptionList: Subscription[] = [];

    constructor(private toastr: ToastrService,
                private confirmDeleteService: ConfirmDeleteService) {}

    ngOnInit() {
      this.subscriptionList.push(
        this.confirmDeleteService.confirmDelete.subscribe((section) => {
          this.removeSection(section);
        }),
      );
    }

    setActiveClass(selectedClass) {
      // @TODO change this only after getting backend response(for edit or delete section)
      this.activeClass = JSON.parse(JSON.stringify(selectedClass));
    }

    editSection(section) {
      for (const se of this.activeClass.sections) {
        se.edit = false;
      }
      section.edit = true;
    }

    updateSection(section, sectionIndex) {
      if (section.name) {
        // @TODO add this in backend success function
        for (const cl of this.classes) {
          if (cl.id === this.activeClass.id) {
            cl.sections[sectionIndex].name = section.name;
          }
        }
        section.edit = false;
        this.toastr.success('Section Name changed for class ' + this.activeClass.name, 'Success', { closeButton: true });
      } else {
        this.toastr.error('Provide Section name', 'Error', { closeButton: true });
      }
    }

    deleteSection(section) {
      /*** send the object that you want to get in return after confirming delete in confirmDeleteService here as data***/
      this.confirmDeleteService.delete.emit({data: section, deleteMessage: 'section'});
    }

    removeSection(section) {
      // @TODO add this in backend success function
      for (const cl of this.classes) {
        if (cl.id === this.activeClass.id) {
          for (let i = 0; i < cl.sections.length; i++) {
            if (section.id === cl.sections[i].id) {
              cl.sections.splice(i, 1);
              this.activeClass.sections.splice(i, 1);
              break;
            }
          }
        }
      }
      this.toastr.success('Section ' + section.name + ' Deleted for class ' + this.activeClass.name, 'Success', { closeButton: true });
    }

    addNewSection() {
      for (const se of this.activeClass.sections) {
        se.edit = false;
      }
      const newSection = {
        name: null,
        add: true
      };
      this.activeClass.sections.push(newSection);
    }

    saveNewSection(section, sectionIndex) {
      if (section.name) {
        // @TODO add this in backend success function
        for (const cl of this.classes) {
          if (cl.id === this.activeClass.id) {
            for (const se of cl.sections) {
              if (section.name && se.name.trim() === section.name.trim()) {
                this.toastr.error('Section Name already exists, Change Name', 'Error', {closeButton: true});
                return;
              }
            }
            cl.sections.push(section);
            // @TODO this will be updated from backend
            cl.sections[sectionIndex].id = this.activeClass.sections[this.activeClass.sections.length - 2].id + 1;
            this.activeClass.sections[sectionIndex].id = this.activeClass.sections[this.activeClass.sections.length - 2].id + 1;
          }
        }
        delete section.add;
        this.toastr.success('Section ' + section.name + ' Added for class ' + this.activeClass.name, 'Success', {closeButton: true});
      } else {
        this.toastr.error('Provide Section name', 'Error', { closeButton: true });
      }
    }

    ngOnDestroy() {
      this.subscriptionList.forEach((s) => s.unsubscribe());
      this.subscriptionList = [];
    }
}
