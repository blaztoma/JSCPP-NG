#include <iostream>
#include <fstream>
using namespace std;
int next(istream& f){char c;f.get(c);return f.peek();}
int main(){ifstream f("data.csv",ios::binary);cout<<next(f);return 0;}
