#include <iostream>
#include <fstream>
using namespace std;
int next(istream& f){char c;f.get(c);return f.peek();}
int main(){ifstream f("data.csv");cout<<next(f);return 0;}
