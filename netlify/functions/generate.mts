import { handleGeneratePost } from '../../src/server/generateStudyPack';

export default async (req: Request): Promise<Response> => {
  return handleGeneratePost(req);
};
