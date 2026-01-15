import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from "@/components/ui/table";

export default function BatchesPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">批次管理</h2>
        <Button>导入/导出（占位）</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>批次名</TableHead>
            <TableHead>数量</TableHead>
            <TableHead>创建时间</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>批次A</TableCell>
            <TableCell>1000</TableCell>
            <TableCell>2024-01-01</TableCell>
          </TableRow>
        </TableBody>
        <TableCaption>数据占位，待接入 API</TableCaption>
      </Table>
    </div>
  );
}

