declare module 'lunar-javascript' {
  export class DaYun {
    getStartYear(): number;
    getEndYear(): number;
    getStartAge(): number;
    getEndAge(): number;
    getGanZhi(): string;
  }

  export class Yun {
    getDaYun(n?: number): DaYun[];
  }

  export class EightChar {
    getYear(): string;
    getYearGan(): string;
    getYearZhi(): string;
    getYearShiShenGan(): string;
    getYearNaYin(): string;
    getMonth(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getMonthShiShenGan(): string;
    getMonthNaYin(): string;
    getDay(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getDayNaYin(): string;
    getTime(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    getTimeShiShenGan(): string;
    getTimeNaYin(): string;
    getYun(gender: number): Yun;
  }

  export class Lunar {
    static fromYmdHms(
      lunarYear: number,
      lunarMonth: number,
      lunarDay: number,
      hour?: number,
      minute?: number,
      second?: number
    ): Lunar;
    getSolar(): Solar;
    getEightChar(): EightChar;
    getYearInGanZhi(): string;
    getMonthInGanZhi(): string;
    getDayInGanZhi(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getYearShengXiao(): string;
    getDayYi(): string[];
    getDayJi(): string[];
    getDayPositionCaiDesc(): string;
    getDayPositionXiDesc(): string;
    getDayNaYin(): string;
  }

  export class Solar {
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour?: number,
      minute?: number,
      second?: number
    ): Solar;
    static fromDate(date: Date): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getLunar(): Lunar;
  }
}
