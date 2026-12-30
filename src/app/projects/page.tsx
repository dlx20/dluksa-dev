import TimeAgo from "@/components/TimeAgo";
import { getProjects } from "@/lib/github";

export default async function page() {
  const project = (await getProjects())

  return (
    <div>
      {
      
      }
    </div>
  );
}
