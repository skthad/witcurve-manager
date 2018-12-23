import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

@Component({
    selector: 'app-sections-select',
    templateUrl: './sections-select.component.html',
    styleUrls: [
        'sections-select.scss'
    ]
})
export class SectionsSelectComponent implements OnInit {
    @Input() sections = [{
        name: 'A',
        isSelected: true
    }, {
        name: 'B',
        isSelected: false
    }];
    @Output() sectionChanged = new EventEmitter();

    ngOnInit() {
      console.log(this.sections);
    }

  sectionChange(section) {
        this.sectionChanged.emit(section);
  }

  allSectionInput(event) {
      if (event.target.checked) {
        for (const section of this.sections) {
          section.isSelected = true;
        }
      } else {
        for (const section of this.sections) {
          section.isSelected = false;
        }
      }
  }
}
