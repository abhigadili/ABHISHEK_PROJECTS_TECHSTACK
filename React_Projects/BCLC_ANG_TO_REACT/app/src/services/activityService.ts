import axios from 'axios';
import { environment } from '../environments/environment';
import { Url } from '../constants/url';

export class ActivityService {
  private static streakCache: Promise<any> | null | any = null;

  static async getActivity(payload: any, persist = false) {
    const defaultValues = {
      srcChannelType: 'Web',
      loyaltyID: localStorage.getItem('loyaltyId'),
    };

    const url = `${environment.REST_URL}/api/v1/activity?filter=data,error?persist=${persist}`;

    if (Array.isArray(payload)) {
      return Promise.all(
        payload.map(item =>
          axios.post(url, { ...item, ...defaultValues })
        )
      );
    }

    return axios.post(url, { ...payload, ...defaultValues });
  }

  static async getStreakPolicy() {
    if (!this.streakCache) {
      const url = `${environment.REST_URL}/api/v1/streakPolicies?select=name,description,goalPolicies,timeLimit,ext`;

      this.streakCache = axios.get(url)
        .then(response => response.data)
        .catch(error => {
          this.streakCache = null;
          throw error;
        });
    }

    return this.streakCache;
  }

  static async getPerks() {
    return axios.get(`${environment.REST_URL}/${Url.rewardPolicy}`);
  }

  static async getCoupons() {
    return axios.get(`${environment.REST_URL}/${Url.rewardPolicies}`);
  }

  static async getCouponList(id: string) {
    return axios.get(`${environment.REST_URL}/${Url.rewards}`, {
      params: { query: id },
    });
  }
}