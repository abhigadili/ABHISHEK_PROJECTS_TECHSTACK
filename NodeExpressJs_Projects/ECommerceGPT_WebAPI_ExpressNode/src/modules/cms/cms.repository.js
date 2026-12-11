import { BaseRepository } from "../../repositories/BaseRepository.js";
export const buildCmsRepos = (m) => ({
  banner: new BaseRepository(m.admin.CmsBanner),
  page: new BaseRepository(m.admin.CmsPage),
  section: new BaseRepository(m.admin.HomeSection),
});
