import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilitiesService {

  FileTypes = ['.xls', '.xlsx', '.doc', '.docx', '.pdf', '.rtf', '.txt', '.png', '.jpg', '.jpeg', '.bmp', '.csv']
  ImageTypes = ['.png', '.jpg', '.jpeg', '.bmp']
  // FileSize = 104857600;
  FileSize    =  52428800;
  constructor() { }

  AMPMtoHRS(time: String) {
    console.log(time);

    var hours = Number(time.match(/^(\d+)/)[1]);
    var minutes = Number(time.match(/:(\d+)/)[1]);
    var AMPM = time.match(/\s(.*)$/)[1];
    if (AMPM.toLowerCase() == "pm" && hours < 12) hours = hours + 12;
    if (AMPM.toLowerCase() == "am" && hours == 12) hours = hours - 12;
    var sHours = hours.toString();
    var sMinutes = minutes.toString();
    if (hours < 10) sHours = "0" + sHours;
    if (minutes < 10) sMinutes = "0" + sMinutes;
    return (sHours + ':' + sMinutes);
  }

  getColonSeparatedTime(time: string) {
    debugger;
    let timeStr = time.split(':');
    return timeStr;
  }
  validateFile(filename): any {
    let fileExt = filename.substring(filename.lastIndexOf('.'));
    fileExt = fileExt.toLowerCase();

    if (this.FileTypes.indexOf(fileExt) < 0) {
      return false;
    }
    return true;
  }
  validateImage(filename): any {
    let fileExt = filename.substring(filename.lastIndexOf('.'));
    fileExt = fileExt.toLowerCase();

    if (this.ImageTypes.indexOf(fileExt) < 0) {
      return false;
    }
    return true;
  }

  validateFileSige(size: any): any {
    return size < this.FileSize;
  }
  arrayToKeyObject(obj: any, keyValue: string, source?, combine?) {
    const textObj = {};
    const keyPair = keyValue.split(',');
    if (keyPair.length === 1) {
      const key = keyPair[0];
      obj.map(el => {
        if (source) {
          el[source].map(s => {
            textObj[s[key].toString()] = s;
          });
        } else {
          textObj[el[key].toString()] = el;
        }
      });
    } else {
      obj.map(el => {
        if (source) {
          el[source].map(s => {
            let newKey = '';
            keyPair.forEach(el => {
              if (s[el] != null) {
                newKey !== '' ? newKey += '#' : null;
                newKey += s[el];
              }
            });
            if (textObj.hasOwnProperty(newKey)) {
              JSON.stringify(s).toLocaleLowerCase() < JSON.stringify(textObj[newKey]).toLocaleLowerCase() ?
                textObj[newKey] = s : null;
            } else {
              textObj[newKey] = s;
            }
          });
        } else {
          let newKey = '';
          keyPair.forEach(e => {
            if (el[e] != null) {
              newKey !== '' ? newKey += '#' : null;
              newKey += el[e];
            }
          });
          if (textObj.hasOwnProperty(newKey)) {
            JSON.stringify(el).toLocaleLowerCase() < JSON.stringify(textObj[newKey]).toLocaleLowerCase() ?
              textObj[newKey] = el : null;
          } else {
            textObj[newKey] = el;
          }
        }
      });
    }
    return textObj;
  }
}
