"use Client";

import Filter from "../ComponentPO/Filter";
import Header from "../ComponentPO/Header";
import PoTable from "../ComponentPO/PoTableHeader";

export default function POTable() {
  return (
    <>
      <div className="container  bg-white dark:bg-gray-900 ">
        <Header
          title="Po List"
          showButton
          buttonLabel="Add po"
          buttonLink="/admin/po/PoForm"
        />
        <Filter />
        <PoTable />
      </div>
    </>
  );
}
