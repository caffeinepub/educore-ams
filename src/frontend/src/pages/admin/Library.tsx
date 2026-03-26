import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddBook,
  useBooks,
  useBorrowBook,
  useBorrowRecords,
  useDeleteBook,
  useReturnBook,
  useStudents,
} from "../../hooks/useQueries";

export default function Library() {
  const { data: books, isLoading: booksLoading } = useBooks();
  const { data: students } = useStudents();
  const { data: borrows, isLoading: borrowsLoading } = useBorrowRecords();
  const addBookMut = useAddBook();
  const deleteBookMut = useDeleteBook();
  const borrowMut = useBorrowBook();
  const returnMut = useReturnBook();

  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    totalCopies: "1",
  });
  const [borrowForm, setBorrowForm] = useState({
    studentId: "",
    bookId: "",
    borrowDate: "",
    returnDate: "",
  });

  const handleAddBook = async () => {
    if (!bookForm.title || !bookForm.author) {
      toast.error("Title and author required");
      return;
    }
    await addBookMut.mutateAsync({
      ...bookForm,
      totalCopies: BigInt(bookForm.totalCopies || 1),
    });
    toast.success("Book added");
    setBookForm({ title: "", author: "", isbn: "", totalCopies: "1" });
  };

  const handleDeleteBook = async (id: bigint) => {
    await deleteBookMut.mutateAsync(id);
    toast.success("Book deleted");
  };

  const handleBorrow = async () => {
    if (
      !borrowForm.studentId ||
      !borrowForm.bookId ||
      !borrowForm.borrowDate ||
      !borrowForm.returnDate
    ) {
      toast.error("All fields required");
      return;
    }
    await borrowMut.mutateAsync({
      studentId: BigInt(borrowForm.studentId),
      bookId: BigInt(borrowForm.bookId),
      borrowDate: borrowForm.borrowDate,
      returnDate: borrowForm.returnDate,
    });
    toast.success("Book borrowed");
    setBorrowForm({
      studentId: "",
      bookId: "",
      borrowDate: "",
      returnDate: "",
    });
  };

  const handleReturn = async (id: bigint) => {
    await returnMut.mutateAsync(id);
    toast.success("Book returned");
  };

  return (
    <div className="space-y-6" data-ocid="library.page">
      {/* Books Table */}
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">Books</CardTitle>
          <Badge variant="secondary">{books?.length ?? 0} titles</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>ISBN</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="library.books.table">
              {booksLoading ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : books?.length === 0 ? (
                <TableRow data-ocid="library.books.empty_state">
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                  >
                    No books in library
                  </TableCell>
                </TableRow>
              ) : (
                books?.map((b, i) => (
                  <TableRow
                    key={String(b.id)}
                    data-ocid={`library.books.item.${i + 1}`}
                  >
                    <TableCell className="font-medium">{b.title}</TableCell>
                    <TableCell>{b.author}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {b.isbn}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          Number(b.availableCopies) > 0
                            ? "default"
                            : "destructive"
                        }
                        className={
                          Number(b.availableCopies) > 0
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                            : ""
                        }
                      >
                        {String(b.availableCopies)}/{String(b.totalCopies)}{" "}
                        available
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteBook(b.id)}
                        data-ocid={`library.books.delete_button.${i + 1}`}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Book + Borrow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Add Book</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                data-ocid="library.book_title.input"
                value={bookForm.title}
                onChange={(e) =>
                  setBookForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Book title"
              />
            </div>
            <div>
              <Label>Author</Label>
              <Input
                data-ocid="library.book_author.input"
                value={bookForm.author}
                onChange={(e) =>
                  setBookForm((p) => ({ ...p, author: e.target.value }))
                }
                placeholder="Author name"
              />
            </div>
            <div>
              <Label>ISBN</Label>
              <Input
                data-ocid="library.book_isbn.input"
                value={bookForm.isbn}
                onChange={(e) =>
                  setBookForm((p) => ({ ...p, isbn: e.target.value }))
                }
                placeholder="ISBN"
              />
            </div>
            <div>
              <Label>Total Copies</Label>
              <Input
                data-ocid="library.book_copies.input"
                type="number"
                min="1"
                value={bookForm.totalCopies}
                onChange={(e) =>
                  setBookForm((p) => ({ ...p, totalCopies: e.target.value }))
                }
              />
            </div>
            <Button
              className="w-full"
              onClick={handleAddBook}
              disabled={addBookMut.isPending}
              data-ocid="library.add_book.button"
            >
              <Plus size={14} className="mr-1" />
              {addBookMut.isPending ? "Adding..." : "Add Book"}
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Borrow Book
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Student</Label>
              <Select
                value={borrowForm.studentId}
                onValueChange={(v) =>
                  setBorrowForm((p) => ({ ...p, studentId: v }))
                }
              >
                <SelectTrigger data-ocid="library.borrow_student.select">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.map((s) => (
                    <SelectItem key={String(s.id)} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Book</Label>
              <Select
                value={borrowForm.bookId}
                onValueChange={(v) =>
                  setBorrowForm((p) => ({ ...p, bookId: v }))
                }
              >
                <SelectTrigger data-ocid="library.borrow_book.select">
                  <SelectValue placeholder="Select book" />
                </SelectTrigger>
                <SelectContent>
                  {books
                    ?.filter((b) => Number(b.availableCopies) > 0)
                    .map((b) => (
                      <SelectItem key={String(b.id)} value={String(b.id)}>
                        {b.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Borrow Date</Label>
                <Input
                  data-ocid="library.borrow_date.input"
                  type="date"
                  value={borrowForm.borrowDate}
                  onChange={(e) =>
                    setBorrowForm((p) => ({ ...p, borrowDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Return Date</Label>
                <Input
                  data-ocid="library.return_date.input"
                  type="date"
                  value={borrowForm.returnDate}
                  onChange={(e) =>
                    setBorrowForm((p) => ({ ...p, returnDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <Button
              className="w-full"
              onClick={handleBorrow}
              disabled={borrowMut.isPending}
              data-ocid="library.borrow.button"
            >
              {borrowMut.isPending ? "Processing..." : "Borrow Book"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Borrow Records */}
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Borrow Records
          </CardTitle>
          <Badge variant="secondary">
            {borrows?.filter((b) => !b.returned).length ?? 0} active
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Borrowed</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="library.borrows.table">
              {borrowsLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : borrows?.length === 0 ? (
                <TableRow data-ocid="library.borrows.empty_state">
                  <TableCell
                    colSpan={6}
                    className="text-center text-muted-foreground py-8"
                  >
                    No borrow records
                  </TableCell>
                </TableRow>
              ) : (
                borrows?.map((br, i) => {
                  const student = students?.find((s) => s.id === br.studentId);
                  const book = books?.find((b) => b.id === br.bookId);
                  return (
                    <TableRow
                      key={String(br.borrowId)}
                      data-ocid={`library.borrows.item.${i + 1}`}
                    >
                      <TableCell>
                        {student?.name ?? `#${String(br.studentId)}`}
                      </TableCell>
                      <TableCell>
                        {book?.title ?? `#${String(br.bookId)}`}
                      </TableCell>
                      <TableCell>{br.borrowDate}</TableCell>
                      <TableCell>{br.returnDate}</TableCell>
                      <TableCell>
                        <Badge
                          variant={br.returned ? "secondary" : "default"}
                          className={
                            !br.returned
                              ? "bg-amber-100 text-amber-700 hover:bg-amber-100"
                              : ""
                          }
                        >
                          {br.returned ? "Returned" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {!br.returned && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReturn(br.borrowId)}
                            data-ocid={`library.return.button.${i + 1}`}
                          >
                            <RotateCcw size={12} className="mr-1" /> Return
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
