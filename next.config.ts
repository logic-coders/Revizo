import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  async redirects() {
    return [
      // Legacy combined slugs -> exact new separate canonical subjects
      { source: "/core-cs/dbms/dbms-t-data-warehousing/:conceptId", destination: "/core-cs/data-warehousing/", permanent: false },
      { source: "/core-cs/dbms/:topicSlug(dbms-t-sql-.*)/:conceptId", destination: "/core-cs/sql-queries/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/dbms/:topicSlug/:conceptId", destination: "/core-cs/database-concepts/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/dbms", destination: "/core-cs/database-concepts/", permanent: false },
      { source: "/core-cs/sql/:topicSlug/:conceptId", destination: "/core-cs/sql-queries/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/sql", destination: "/core-cs/sql-queries/", permanent: false },
      { source: "/core-cs/database-data-systems/:topicSlug(dwh-.*)/:conceptId", destination: "/core-cs/data-warehousing/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/database-data-systems/:topicSlug(dbms-t-sql-.*)/:conceptId", destination: "/core-cs/sql-queries/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/database-data-systems/:topicSlug(sqlr-.*)/:conceptId", destination: "/core-cs/sql-queries/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/database-data-systems/:topicSlug/:conceptId", destination: "/core-cs/database-concepts/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/database-data-systems", destination: "/core-cs/database-concepts/", permanent: false },

      { source: "/core-cs/programming-dsa/:topicSlug(sebi-t-sorting)/:conceptId", destination: "/core-cs/algorithms/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/programming-dsa/:topicSlug(algo-.*)/:conceptId", destination: "/core-cs/algorithms/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/programming-dsa/:topicSlug(dsa-t-prog-concepts|prog-.*|sebi-t-strings)/:conceptId", destination: "/core-cs/programming-concepts/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/programming-dsa/:topicSlug(dsa-.*)/:conceptId", destination: "/core-cs/dsa/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/programming-dsa", destination: "/core-cs/programming-concepts/", permanent: false },

      { source: "/core-cs/python-r-analytics/:topicSlug/:conceptId", destination: "/core-cs/data-analytics/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/python-r-analytics", destination: "/core-cs/data-analytics/", permanent: false },

      { source: "/core-cs/linux-unix-shell/:topicSlug(lnx-.*)/:conceptId", destination: "/core-cs/linux/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/linux-unix-shell/:topicSlug/:conceptId", destination: "/core-cs/shell-programming/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/linux-unix-shell", destination: "/core-cs/shell-programming/", permanent: false },

      { source: "/core-cs/computer-systems/:topicSlug(cn-.*)/:conceptId", destination: "/core-cs/computer-networks/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/computer-systems/:topicSlug(coa-.*)/:conceptId", destination: "/core-cs/coa/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/computer-systems/:topicSlug/:conceptId", destination: "/core-cs/operating-systems/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/computer-systems", destination: "/core-cs/operating-systems/", permanent: false },

      { source: "/core-cs/operating-systems-coa/:topicSlug(coa-.*)/:conceptId", destination: "/core-cs/coa/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/operating-systems-coa/:topicSlug/:conceptId", destination: "/core-cs/operating-systems/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/operating-systems-coa", destination: "/core-cs/operating-systems/", permanent: false },
      { source: "/core-cs/operating-systems/os-t-shell/:conceptId", destination: "/core-cs/shell-programming/", permanent: false },

      { source: "/core-cs/toc-compiler-design/:topicSlug(cmp-.*)/:conceptId", destination: "/core-cs/compiler-design/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/toc-compiler-design/:topicSlug/:conceptId", destination: "/core-cs/toc/:topicSlug/:conceptId/", permanent: false },
      { source: "/core-cs/toc-compiler-design", destination: "/core-cs/toc/", permanent: false },
    ];
  },
};

export default nextConfig;
