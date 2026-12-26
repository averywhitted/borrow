export interface Book {
  id: string;
  title: string;
  author: string;
  year?: number;
  pages?: number;
  genres: string[];
  about?: string;
  /** Real cover image. Books without one get a drawn cover. */
  coverUrl?: string;
}

export const GENRES = [
  'Literary Fiction', 'Sci-Fi', 'Fantasy', 'Horror', 'Mystery', 'Thriller', 'Romance', 'LGBTQ+', 'Historical Fiction',
  'Classics', 'Nonfiction', 'Biography', 'Memoir', 'Essays', 'Graphic Novel', 'Poetry', 'Young Adult',
];

/** Sample books until there is a real book lookup. */
export const CATALOG: Book[] = [
  { id: 'life-of-pi', title: 'Life of Pi', author: 'Yann Martel', year: 2001, pages: 319, genres: ['Literary Fiction'], about: 'A young man survives 227 days in a lifeboat with a Bengal tiger, in a story about faith, will and the nature of reality.' },
  { id: 'fahrenheit-451', title: 'Fahrenheit 451', author: 'Ray Bradbury', year: 1953, pages: 158, genres: ['Sci-Fi', 'Classics'], about: 'Books are outlawed and firemen burn any they find. Then fireman Guy Montag meets a neighbor who makes him wonder why.' },
  { id: 'jane-eyre', title: 'Jane Eyre', author: 'Charlotte Brontë', year: 1847, pages: 507, genres: ['Romance', 'Classics'], about: 'An orphaned governess falls for her brooding employer, Mr. Rochester, in a house that is hiding something.' },
  { id: 'the-catcher-in-the-rye', title: 'The Catcher in the Rye', author: 'J.D. Salinger', year: 1951, pages: 277, genres: ['Literary Fiction', 'Classics'], about: 'Holden Caulfield is expelled from prep school and wanders New York, looking for anyone who isn’t a phony.' },
  { id: 'macbeth', title: 'Macbeth', author: 'William Shakespeare', year: 1606, pages: 83, genres: ['Classics'], about: 'A Scottish general hears a prophecy from three witches and murders his way to the throne.' },
  { id: 'lord-of-the-flies', title: 'Lord of the Flies', author: 'William Golding', year: 1954, pages: 224, genres: ['Literary Fiction', 'Classics'], about: 'Boys stranded on an island try to govern themselves. It goes badly.' },
  { id: 'project-hail-mary', title: 'Project Hail Mary', author: 'Andy Weir', year: 2021, pages: 476, genres: ['Sci-Fi'], about: 'A science teacher wakes up alone on a spaceship and slowly remembers that he is there to save the Earth.' },
  { id: 'orbital', title: 'Orbital', author: 'Samantha Harvey', year: 2023, pages: 224, genres: ['Literary Fiction', 'Sci-Fi'], about: 'Six astronauts circle the Earth over a single day, watching the planet below and thinking about home.' },
  { id: 'normal-people', title: 'Normal People', author: 'Sally Rooney', year: 2018, pages: 273, genres: ['Literary Fiction', 'Romance'], about: 'Connell and Marianne drift in and out of each other’s lives from school through college.' },
  { id: 'the-midnight-library', title: 'The Midnight Library', author: 'Matt Haig', year: 2020, pages: 304, genres: ['Fantasy'], about: 'Between life and death there is a library, and every book in it is another life you could have lived.' },
  { id: 'the-stand', title: 'The Stand', author: 'Stephen King', year: 1978, pages: 1153, genres: ['Horror', 'Fantasy'], about: 'A plague wipes out most of humanity. The survivors are drawn to one side or the other.' },
  { id: 'it', title: 'It', author: 'Stephen King', year: 1986, pages: 1138, genres: ['Horror'], about: 'Seven friends return to their hometown to face the thing that hunted them as children.' },
  { id: 'the-shining', title: 'The Shining', author: 'Stephen King', year: 1977, pages: 447, genres: ['Horror'], about: 'A family looks after an empty mountain hotel for the winter. The hotel is not quite empty.' },
  { id: 'the-song-of-achilles', title: 'The Song of Achilles', author: 'Madeline Miller', year: 2011, pages: 378, genres: ['LGBTQ+', 'Fantasy'], about: 'The Trojan War, told by Patroclus, who loved Achilles.' },
  { id: 'klara-and-the-sun', title: 'Klara and the Sun', author: 'Kazuo Ishiguro', year: 2021, pages: 303, genres: ['Sci-Fi', 'Literary Fiction'], about: 'An artificial friend watches from a shop window, waiting for a child to choose her.' },
  { id: 'never-let-me-go', title: 'Never Let Me Go', author: 'Kazuo Ishiguro', year: 2005, pages: 288, genres: ['Sci-Fi', 'Literary Fiction'], about: 'Three friends from an English boarding school learn what they were raised for.' },
  { id: 'recursion', title: 'Recursion', author: 'Blake Crouch', year: 2019, pages: 336, genres: ['Sci-Fi', 'Thriller'], about: 'People start waking up with memories of lives they never lived.' },
  { id: 'parable-of-the-sower', title: 'Parable of the Sower', author: 'Octavia Butler', year: 1993, pages: 299, genres: ['Sci-Fi'], about: 'A teenager who feels other people’s pain walks north through a collapsing California.' },
  { id: 'beloved', title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324, genres: ['Literary Fiction', 'Historical Fiction'], about: 'Sethe escaped slavery, but her house in Ohio is haunted by what it took.' },
  { id: 'their-eyes-were-watching-god', title: 'Their Eyes Were Watching God', author: 'Zora Neale Hurston', year: 1937, pages: 286, genres: ['Classics', 'Literary Fiction'], about: 'Janie Crawford comes home and tells her best friend about three marriages and one love.' },
  { id: 'piranesi', title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272, genres: ['Fantasy'], about: 'Piranesi lives in a house of endless halls and tides, and begins to suspect it is not the whole world.' },
  { id: 'the-remains-of-the-day', title: 'The Remains of the Day', author: 'Kazuo Ishiguro', year: 1989, pages: 245, genres: ['Literary Fiction'], about: 'An English butler takes a road trip and looks back on a life spent in service.' },
  { id: 'dune', title: 'Dune', author: 'Frank Herbert', year: 1965, pages: 412, genres: ['Sci-Fi'], about: 'Paul Atreides and his family take over the desert planet that everyone in the universe wants.' },
  { id: 'kindred', title: 'Kindred', author: 'Octavia Butler', year: 1979, pages: 287, genres: ['Historical Fiction', 'Sci-Fi'], about: 'A modern Black woman is pulled back in time, again and again, to a plantation before the Civil War.' },
  { id: 'convenience-store-woman', title: 'Convenience Store Woman', author: 'Sayaka Murata', year: 2016, pages: 163, genres: ['Literary Fiction'], about: 'Keiko is 36, works in a convenience store and is perfectly happy. Everyone else is worried.' },
  { id: 'giovannis-room', title: "Giovanni's Room", author: 'James Baldwin', year: 1956, pages: 159, genres: ['LGBTQ+', 'Classics'], about: 'An American in Paris falls for an Italian bartender and can’t admit what it means.' },
  { id: 'tomorrow-and-tomorrow-and-tomorrow', title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', year: 2022, pages: 480, genres: ['Literary Fiction'], about: 'Two friends make video games together across decades of love and rivalry.' },
  { id: 'the-covenant-of-water', title: 'The Covenant of Water', author: 'Abraham Verghese', year: 2023, pages: 736, genres: ['Historical Fiction'], about: 'Three generations of a family in South India, where in every one someone drowns.' },
  { id: 'intermezzo', title: 'Intermezzo', author: 'Sally Rooney', year: 2024, pages: 464, genres: ['Literary Fiction'], about: 'Two brothers grieve their father in very different ways.' },
  { id: 'james', title: 'James', author: 'Percival Everett', year: 2024, pages: 320, genres: ['Literary Fiction', 'Historical Fiction'], about: 'Huckleberry Finn, told by Jim.' },
  { id: 'the-women', title: 'The Women', author: 'Kristin Hannah', year: 2024, pages: 480, genres: ['Historical Fiction'], about: 'An Army nurse comes home from Vietnam to a country that won’t admit she was there.' },
  { id: 'all-fours', title: 'All Fours', author: 'Miranda July', year: 2024, pages: 368, genres: ['Literary Fiction'], about: 'A woman sets off across the country and stops at a motel half an hour from home.' },
  { id: 'the-god-of-the-woods', title: 'The God of the Woods', author: 'Liz Moore', year: 2024, pages: 400, genres: ['Mystery'], about: 'A girl vanishes from an Adirondacks summer camp, years after her brother did.' },
];
